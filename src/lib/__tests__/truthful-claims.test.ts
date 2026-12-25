import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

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

const files = ['src', 'public']
  .flatMap((dir) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).map((file) => join(dir, file)))
  .filter((file) => /\.(tsx?|json|html|md|txt|svg)$/.test(file) && !file.includes('__tests__') && statSync(file).isFile());

describe('truthful claims', () => {
  it.each(removedClaims)('no user-facing file claims %s', (claim) => {
    expect(files.filter((file) => claim.test(readFileSync(file, 'utf8')))).toEqual([]);
  });
});
