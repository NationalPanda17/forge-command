// Days of a part in stock (21.0): one figure, the same on every screen.
import { describe, expect, it } from 'vitest';
import { inputDays } from '../../src/sim/selectors';

describe('inputDays', () => {
  it('counts the gross draw, output over (1 - scrap), as the tick does', () => {
    // 10 a day at 20% scrap draws 12.5 parts a day; 100 parts last 8 whole days.
    expect(inputDays(100, 10, 1, 0.2)).toBe(8);
  });

  it('rounds down, so a part that runs out tomorrow shows 0 days', () => {
    expect(inputDays(0.9, 1, 1, 0)).toBe(0);
    expect(inputDays(1.9, 1, 1, 0)).toBe(1);
  });

  it('is exact on whole days', () => {
    expect(inputDays(30, 2, 0.5, 0)).toBe(30);
  });

  it('is endless for a part the recipe does not use', () => {
    expect(inputDays(10, 1, 0, 0)).toBe(Infinity);
  });
});
