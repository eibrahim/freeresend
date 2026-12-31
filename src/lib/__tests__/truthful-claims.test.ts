import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getFreeResendCostBreakdown } from '../pricing-calculator';

// Claims taken off the site because nothing supports them (ELI-4055).
// The hosted version does not exist yet, so it has no price, no feature list and no SLA.
const removedClaims = [
  /coming soon/i,
  /uptime SLA/i,
  /already saving money/i,
  /early access/i,
  /\$15\/month/,
  /hosted pricing/i,
  /hosted version = /i,
  /fully managed/i,
];

// Claims that the calculator or the API code contradicts, or that nothing supports.
const contradictedClaims = [
  // The software has no platform fee, but SES, hosting and upkeep cost money. The calculator adds them up.
  /\d+% (cost )?savings/i,
  /save hundreds/i,
  /how much (you can|you'll|you will) save/i,
  /freeresend cheaper\?|start saving/i,
  /premium price tag|fraction of the cost|instead of premium pricing/i,
  /\$1\.00 - \$2\.00/,
  /\$5\/month/,
  /small flat fee|= flat fee/i,
  // An API key can only send email here, and the input rules are stricter than Resend's.
  /100%[*\s]*(resend|api)?[\s-]*compatib/i,
  /drop-in/i,
  // Only the send route takes the Resend SDK's key.
  /service compatible with Resend|provides a Resend-compatible API/i,
  /### Email[^#]*\(Resend[- ]Compatible\)/i,
  /zero code changes|no changes needed|works unchanged|works the same|exactly as before/i,
  /one[- ]line migration|literally one line/i,
  // No setup time was measured, and DNS changes take longer.
  /(under|<) ?\d+ (seconds|minutes)/i,
  /\d+\+ minutes/i,
  /lightning setup/i,
  // The code creates DKIM, SPF and DMARC records. Nothing shows a compliance programme.
  /enterprise security|security compliance/i,
  // EliteCoders offers no enterprise support for FreeResend on its site.
  /enterprise support/i,
];

const read = (file: string) => readFileSync(file, 'utf8').replace(/\s+/g, ' ');

const files = ['src', 'public']
  .flatMap((dir) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).map((file) => join(dir, file)))
  .filter((file) => /\.(tsx?|json|html|md|txt|svg)$/.test(file) && !file.includes('__tests__') && statSync(file).isFile());

const documents = ['README.md', 'PROJECT_SUMMARY.md', 'test-email.js'];

describe('truthful claims', () => {
  it.each(removedClaims)('no user-facing file claims %s', (claim) => {
    expect(files.filter((file) => claim.test(readFileSync(file, 'utf8')))).toEqual([]);
  });

  it.each(contradictedClaims)('no user-facing file or document claims %s', (claim) => {
    expect([...files, ...documents].filter((file) => claim.test(read(file)))).toEqual([]);
  });

  it('shows the calculator result in the homepage example', () => {
    const { sesCost, hostingCost, maintenanceCost, totalCost } = getFreeResendCostBreakdown(100000);
    const page = read('src/components/LandingPage.tsx');
    expect(page).toContain(
      `100k emails/month: about $${totalCost}. That is SES $${sesCost}, hosting $${hostingCost} and maintenance $${maintenanceCost}. AWS charges extra for attachment data.`
    );
    // Resend changes its prices, so the example names none.
    expect(page).not.toMatch(/\$\d+ with Resend|vs Resend/);
  });

  it('names the costs that the calculator adds up on the pricing page', () => {
    const { flatFee, hostingCost, maintenanceCost } = getFreeResendCostBreakdown(100000);
    const page = read('src/app/pricing/page.tsx');
    expect(page).toContain('SES Rate + Hosting + Maintenance + Platform Fee');
    expect(page).toContain(`Platform fee: $${flatFee}, the software is free`);
    expect(page).toContain(`Hosting: $${hostingCost} a month, maintenance: $${maintenanceCost} a month`);
    expect(page).toContain('This is an estimate. AWS charges extra for attachment data.');
  });

  it('gives the full address for the Resend SDK on the pricing page', () => {
    expect(read('src/app/pricing/page.tsx')).toContain('Set RESEND_BASE_URL to https://your-freeresend-domain.com/api');
  });

  // The SDK sends content_type and content_id, and the route reads neither.
  it('says in the README what the SDK loses with an attachment', () => {
    expect(read('src/app/api/emails/route.ts')).not.toMatch(/content_type|content_id|contentId/);
    expect(read('README.md')).toMatch(/`contentType` and `contentId`[^.]*lost/);
    expect(read('README.md')).toMatch(/every attachment needs a `filename` and its `content` as Base64 text/);
  });
});
