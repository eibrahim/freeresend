/**
 * Unit tests for pricing calculator functions
 */

import {
  getResendCost,
  getFreeResendCost,
  comparePricing,
  formatUSD,
  formatPercent,
  clampVolume,
  calculateSavings,
} from '../pricing-calculator';

describe('getResendCost', () => {
  it('should return correct costs for all pricing tiers', () => {
    // Test all tier boundaries and spot checks
    const testCases: [number, number | null, string][] = [
      [0, 0, 'Free'],
      [3000, 0, 'Free'],
      [3001, 20, 'Pro'],
      [50000, 20, 'Pro'],
      [50001, 35, 'Business'],
      [100000, 35, 'Business'],
      [100001, 160, 'Scale'],
      [200000, 160, 'Scale'],
      [200001, 350, 'Enterprise'],
      [500000, 350, 'Enterprise'],
      [500001, 650, 'Enterprise+'],
      [1000000, 650, 'Enterprise+'],
      [1000001, 825, 'Enterprise++'],
      [1500000, 825, 'Enterprise++'],
      [1500001, 1050, 'Enterprise Max'],
      [2500000, 1050, 'Enterprise Max'],
      [2500001, null, 'Contact Sales'],
      [5000000, null, 'Contact Sales'],
    ];

    testCases.forEach(([volume, expectedCost, expectedPlan]) => {
      const result = getResendCost(volume);
      expect(result.cost).toBe(expectedCost);
      expect(result.plan).toBe(expectedPlan);
    });
  });

  it('should handle edge cases with volume clamping', () => {
    // Negative volumes should be clamped to 0
    expect(getResendCost(-1000)).toEqual({
      cost: 0,
      plan: 'Free',
      note: 'Free tier includes up to 3,000 emails'
    });

    // Volumes above 5M should be clamped to 5M
    expect(getResendCost(10000000)).toEqual({
      cost: null,
      plan: 'Contact Sales',
      note: 'Custom pricing for volumes over 2.5M emails/month'
    });
  });

  it('should include appropriate notes', () => {
    // Free tier should include note
    const freeResult = getResendCost(0);
    expect(freeResult.note).toBe('Free tier includes up to 3,000 emails');

    // Contact sales should include note
    const contactResult = getResendCost(3000000);
    expect(contactResult.note).toBe('Custom pricing for volumes over 2.5M emails/month');

    // Paid tiers should not include notes
    const paidResult = getResendCost(50000);
    expect(paidResult.note).toBeUndefined();
  });
});

describe('getFreeResendCost', () => {
  it('should calculate correct costs with default parameters', () => {
    // New defaults: $0 platform fee + $15 hosting + $10 maintenance = $25 base cost
    const testCases: [number, number][] = [
      [0, 25.00],          // Base cost: $0 + $15 + $10
      [1000, 25.10],       // Base + 1k emails = $0.10 SES
      [3000, 25.30],       // Base + 3k emails = $0.30 SES
      [10000, 26.00],      // Base + 10k emails = $1.00 SES
      [50000, 30.00],      // Base + 50k emails = $5.00 SES
      [100000, 35.00],     // Base + 100k emails = $10.00 SES
      [200000, 45.00],     // Base + 200k emails = $20.00 SES
      [500000, 75.00],     // Base + 500k emails = $50.00 SES
      [1000000, 125.00],   // Base + 1M emails = $100.00 SES
      [2500000, 275.00],   // Base + 2.5M emails = $250.00 SES
    ];

    testCases.forEach(([volume, expected]) => {
      const result = getFreeResendCost(volume);
      expect(result).toBeCloseTo(expected, 2);
    });
  });

  it('should handle custom flat fees and SES rates', () => {
    // Custom flat fee (still includes default hosting + maintenance)
    expect(getFreeResendCost(0, 10.00, 0.10)).toBe(35.00); // $10 + $15 + $10

    // Custom SES rate
    expect(getFreeResendCost(10000, 0.00, 0.20)).toBe(27.00); // $0 + $15 + $10 + $2.00 SES

    // Both custom
    expect(getFreeResendCost(50000, 0, 0.05)).toBe(27.50); // $0 + $15 + $10 + $2.50 SES
  });

  it('should handle edge cases', () => {
    // Negative volume clamped to 0
    expect(getFreeResendCost(-1000, 0, 0.10)).toBe(25.00); // Base cost

    // Volume above 5M clamped to 5M
    expect(getFreeResendCost(10000000, 0, 0.10)).toBe(525.00); // Base + $500 SES

    // Negative flat fee clamped to 0
    expect(getFreeResendCost(1000, -5, 0.10)).toBe(25.10); // $0 + $15 + $10 + $0.10 SES

    // Negative SES rate clamped to 0
    expect(getFreeResendCost(1000, 0, -0.10)).toBe(25.00); // Base cost only
  });

  it('should handle fractional calculations precisely', () => {
    // Test that we don't round up to next 1000 - linear pricing
    expect(getFreeResendCost(1, 0, 0.10)).toBe(25.00);      // $0 + $15 + $10 + $0.00 (rounds to nearest cent)
    expect(getFreeResendCost(500, 0, 0.10)).toBe(25.05);    // $0 + $15 + $10 + $0.05
    expect(getFreeResendCost(2500001, 0, 0.10)).toBe(275.00); // Base + $250.00 SES (rounds to nearest cent)
  });
});

describe('comparePricing', () => {
  it('should compare self-hosting with Resend', () => {
    const result = comparePricing(50000, 0.00, 0.10);

    expect(result.resendCost).toBe(20);
    expect(result.freeResendCost).toBe(30.00); // $0 + $15 + $10 + $5 SES

    // Should calculate savings vs Resend
    expect(result.savingsAbs).toBeCloseTo(-10.00, 2); // Self-hosted is more expensive
    expect(result.savingsPct).toBeCloseTo(-50.0, 1);
  });

  it('should quote no hosted version, which is not available', () => {
    expect(Object.keys(comparePricing(200000)).filter((key) => key.startsWith('hosted'))).toEqual([]);
    expect(Object.keys(calculateSavings({ volume: 200000 })).filter((key) => key.startsWith('hosted'))).toEqual([]);
  });

  it('should match acceptance criteria exactly', () => {
    const testCases: [number, number | null, number, number | null, number | null][] = [
      // [volume, resendCost, freeResendCost, savingsAbs, savingsPct]
      [1000, 0, 25.10, null, null],                   // Free tier - no savings calc
      [3000, 0, 25.30, null, null],                   // Free tier - no savings calc
      [5000, 20, 25.50, -5.50, -27.5],              // Self-hosted more expensive
      [50000, 20, 30.00, -10.00, -50.0],            // Self-hosted more expensive
      [100000, 35, 35.00, 0.00, 0.0],               // Self-hosted same cost
      [200000, 160, 45.00, 115.00, 71.9],           // Much cheaper than Resend
      [500000, 350, 75.00, 275.00, 78.6],           // Much cheaper than Resend
      [1000000, 650, 125.00, 525.00, 80.8],        // Much cheaper than Resend
      [2500000, 1050, 275.00, 775.00, 73.8],       // Much cheaper than Resend
      [2500001, null, 275.00, null, null],         // Contact sales - no savings
    ];

    testCases.forEach(([volume, expectedResend, expectedFreeResend, expectedSavingsAbs, expectedSavingsPct]) => {
      const result = comparePricing(volume, 0.00, 0.10);

      expect(result.resendCost).toBe(expectedResend);
      expect(result.freeResendCost).toBeCloseTo(expectedFreeResend, 2);

      if (expectedSavingsAbs !== null) {
        expect(result.savingsAbs).toBeCloseTo(expectedSavingsAbs, 2);
      } else {
        expect(result.savingsAbs).toBeNull();
      }

      if (expectedSavingsPct !== null) {
        expect(result.savingsPct).toBeCloseTo(expectedSavingsPct, 1);
      } else {
        expect(result.savingsPct).toBeNull();
      }
    });
  });

  it('should include correct plan information', () => {
    const result3k = comparePricing(3000);
    expect(result3k.resendPlan).toBe('Free');

    const result50k = comparePricing(50000);
    expect(result50k.resendPlan).toBe('Pro');

    const result3M = comparePricing(3000000);
    expect(result3M.resendPlan).toBe('Contact Sales');
    expect(result3M.resendNote).toContain('Custom pricing');
  });
});

describe('formatUSD', () => {
  it('should format currency correctly', () => {
    expect(formatUSD(0)).toBe('$0.00');
    expect(formatUSD(5.3)).toBe('$5.30');
    expect(formatUSD(10)).toBe('$10.00');
    expect(formatUSD(1000)).toBe('$1,000.00');
    expect(formatUSD(1234.56)).toBe('$1,234.56');
    expect(formatUSD(1000000)).toBe('$1,000,000.00');
  });
});

describe('formatPercent', () => {
  it('should format percentages correctly', () => {
    expect(formatPercent(0)).toBe('0.0%');
    expect(formatPercent(50.0)).toBe('50.0%');
    expect(formatPercent(84.375)).toBe('84.4%');
    expect(formatPercent(100)).toBe('100.0%');
  });
});

describe('clampVolume', () => {
  it('should clamp values to valid range', () => {
    expect(clampVolume(-1000)).toBe(0);
    expect(clampVolume(0)).toBe(0);
    expect(clampVolume(1000)).toBe(1000);
    expect(clampVolume(5000000)).toBe(5000000);
    expect(clampVolume(10000000)).toBe(5000000);
  });
});

describe('calculateSavings', () => {
  it('should provide simplified interface for external use', () => {
    const result = calculateSavings({ volume: 50000 });

    expect(result.resendCost).toBe(20);
    expect(result.freeResendCost).toBe(30.00); // $0 + $15 + $10 + $5 SES
    expect(result.savingsAbs).toBeCloseTo(-10.00, 2); // Self-hosted more expensive
    expect(result.savingsPct).toBeCloseTo(-50.0, 1);
  });

  it('should handle custom parameters', () => {
    const result = calculateSavings({
      volume: 100000,
      flatFee: 0,
      sesRate: 0.05
    });

    expect(result.resendCost).toBe(35);
    expect(result.freeResendCost).toBe(30.00); // $0 + $15 + $10 + $5 SES
    expect(result.savingsAbs).toBeCloseTo(5.00, 2);
    expect(result.savingsPct).toBeCloseTo(14.3, 1);
  });
});

describe('Integration tests', () => {
  it('should handle all boundary conditions correctly', () => {
    // Test tier boundaries don't have off-by-one errors
    const boundaryTests = [
      [2999, 0],    // Just below free limit
      [3000, 0],    // At free limit
      [3001, 20],   // Just above free limit
      [49999, 20],  // Just below next tier
      [50000, 20],  // At tier limit
      [50001, 35],  // Just above tier limit
    ];

    boundaryTests.forEach(([volume, expectedCost]) => {
      const result = getResendCost(volume);
      expect(result.cost).toBe(expectedCost);
    });
  });

  it('should maintain precision for large volumes', () => {
    // Ensure calculations remain precise at high volumes
    const result = comparePricing(2500001, 0.00, 0.10);

    expect(result.freeResendCost).toBe(275.00);  // $0 + $15 + $10 + $250 SES (rounded to nearest cent)
    expect(result.resendCost).toBeNull();
    expect(result.savingsAbs).toBeNull();
  });
});