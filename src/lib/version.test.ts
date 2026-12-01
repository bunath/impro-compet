import { describe, expect, it } from 'vitest';
import { compareVersions, isSemver } from './version';

describe('version', () => {
  it('compare numériquement, pas alphabétiquement', () => {
    expect(compareVersions('1.10.0', '1.9.0')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
    expect(compareVersions('0.9.9', '1.0.0')).toBeLessThan(0);
  });
  it('gère un numéro plus court', () => {
    expect(compareVersions('1.0', '1.0.0')).toBe(0);
  });
  it('reconnaît les versions valides', () => {
    expect(isSemver('1.0.0')).toBe(true);
    expect(isSemver('README')).toBe(false);
  });
});
