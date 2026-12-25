/**
 * Component tests for PricingCalculator
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import PricingCalculator from '../PricingCalculator';

// Mock WaitlistSignup component
jest.mock('../WaitlistSignup', () => {
  return function MockWaitlistSignup({ 
    estimatedVolume, 
    onSuccess, 
    compact, 
    trackingContext 
  }: {
    estimatedVolume?: number;
    onSuccess?: () => void;
    compact?: boolean;
    trackingContext?: string;
  }) {
    return (
      <div data-testid="waitlist-signup">
        <div>Estimated Volume: {estimatedVolume}</div>
        <div>Compact: {compact ? 'true' : 'false'}</div>
        <div>Tracking Context: {trackingContext}</div>
        <input 
          aria-label="Email Address *" 
          placeholder="test@example.com"
          data-testid="waitlist-email"
        />
        <button 
          onClick={() => onSuccess?.()}
          data-testid="waitlist-submit"
        >
          Join Waitlist
        </button>
      </div>
    );
  };
});

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

// @ts-expect-error - Mock localStorage for testing
global.localStorage = localStorageMock;

describe('PricingCalculator', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
    localStorageMock.clear.mockClear();
    
    // Reset localStorage to return null for all keys by default
    localStorageMock.getItem.mockReturnValue(null);
    
    // Reset any global state
    jest.clearAllMocks();
  });

  it('renders with all pricing options', () => {
    render(<PricingCalculator />);
    
    // Check that all three cost cards are present
    expect(screen.getByText('Resend')).toBeInTheDocument();
    expect(screen.getByText('Self-Hosted')).toBeInTheDocument();
    expect(screen.getByText('Savings')).toBeInTheDocument();
  });

  it('shows no price, features or recommendation for the hosted version', () => {
    render(<PricingCalculator />);
    
    expect(screen.getByText('Hosted Version: Not Available Yet')).toBeInTheDocument();
    expect(screen.queryByText('Hosted')).not.toBeInTheDocument();
    expect(screen.queryByText('Pricing Breakdown')).not.toBeInTheDocument();
    expect(screen.queryByText('Features')).not.toBeInTheDocument();
    expect(screen.queryByText('Recommended')).not.toBeInTheDocument();
  });

  it('displays waitlist signup by default', () => {
    render(<PricingCalculator />);
    
    // Should show waitlist signup section
    expect(screen.getByTestId('waitlist-signup')).toBeInTheDocument();
    expect(screen.getByText('FreeResend is self-hosted. Leave your email and we will tell you if a hosted version opens.')).toBeInTheDocument();
  });

  it('can be rendered in embeddable mode', () => {
    render(<PricingCalculator embeddable={true} />);
    
    // Should still show the cost cards
    expect(screen.getByText('Resend')).toBeInTheDocument();
    expect(screen.getByText('Self-Hosted')).toBeInTheDocument();
    
    // Should not show waitlist signup in embeddable mode
    expect(screen.queryByTestId('waitlist-signup')).not.toBeInTheDocument();
  });

  it('can hide waitlist signup', () => {
    render(<PricingCalculator showWaitlist={false} />);
    
    // Should show neither the waitlist signup nor the hosted version
    expect(screen.queryByTestId('waitlist-signup')).not.toBeInTheDocument();
    expect(screen.queryByText(/hosted version/i)).not.toBeInTheDocument();
  });

  it('tracks a waitlist signup from the calculator', async () => {
    const user = userEvent.setup();
    window.gtag = jest.fn();
    render(<PricingCalculator />);
    
    // Click the mock submit button to trigger success
    await user.click(screen.getByTestId('waitlist-submit'));
    
    expect(window.gtag).toHaveBeenCalledWith('event', 'waitlist_signup_from_calculator', {
      volume: 50000,
      self_hosted_cost: 30,
      resend_cost: 20,
    });
    delete window.gtag;
  });
});
