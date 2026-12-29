import { describe, it, expect } from 'vitest';
import { holeLoad, withStemming } from '.';

describe('holeLoad', () => {
  it('keeps charge and powder factor consistent', () => {
    const p = { benchHeight: 10, subdrill: 1, holeDiameter: 89 } as Parameters<typeof holeLoad>[0];
    const l = holeLoad(p, 2.5, 3, 0.6);
    expect(l.chargeKg / (2.5 * 3 * 10)).toBeCloseTo(0.6);
    expect(l.stemmingM).toBeGreaterThan(1.5);
    expect(l.stemmingM).toBeLessThan(3);
  });
});

describe('stemming', () => {
  it('shortens the charge column', () => {
    const p = { benchHeight: 10, bottomChargeLength: 2, columnChargeLength: 6 } as Parameters<typeof withStemming>[0];
    const q = withStemming(p, 3);
    expect(q.bottomChargeLength + q.columnChargeLength).toBeCloseTo(7);
  });
});
