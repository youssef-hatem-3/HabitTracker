import { getProgressMetrics } from '@/utils';

describe('getProgressMetrics', () => {
  test('defaults to a target of 100', () => {
    expect(getProgressMetrics(42)).toEqual({
      target: 100,
      completed: 42,
      percentage: 42,
      percentLabel: 42,
    });
  });

  test.each([
    [3, 5, 5, 3, 60],
    [0, 5, 5, 0, 0],
    [5, 5, 5, 5, 100],
    [-1, 5, 5, 0, 0],
    [8, 5, 5, 5, 100],
    [2.5, 5, 5, 2.5, 50],
    [3, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [3, -5, 0, 0, 0],
    [Number.NaN, 5, 5, 0, 0],
    [Number.POSITIVE_INFINITY, 5, 5, 0, 0],
    [Number.NEGATIVE_INFINITY, 5, 5, 0, 0],
    [3, Number.NaN, 0, 0, 0],
    [3, Number.POSITIVE_INFINITY, 0, 0, 0],
    [3, Number.NEGATIVE_INFINITY, 0, 0, 0],
  ])(
    'normalizes value=%s and total=%s',
    (value, total, target, completed, percentage) => {
      expect(getProgressMetrics(value, total)).toEqual({
        target,
        completed,
        percentage,
        percentLabel: percentage,
      });
    },
  );

  test('preserves a fractional percentage for visuals while rounding its label', () => {
    const result = getProgressMetrics(1, 3);
    expect(result.percentage).toBeCloseTo(33.3333333333);
    expect(result.percentLabel).toBe(33);
    expect(result.completed).toBe(1);
    expect(result.target).toBe(3);
  });

  test('rounds half percentages upward without rounding the visual fill', () => {
    expect(getProgressMetrics(1, 8)).toEqual({
      target: 8,
      completed: 1,
      percentage: 12.5,
      percentLabel: 13,
    });
  });
});
