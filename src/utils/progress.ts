/** Normalized numbers for progress visuals and their accessible labels. */
export interface ProgressMetrics {
  target: number;
  completed: number;
  percentage: number;
  percentLabel: number;
}

/** Format supplied counts for display; domain totals are owned by the backend. */
export function getProgressMetrics(
  value: number,
  total = 100,
): ProgressMetrics {
  const target = Number.isFinite(total) ? Math.max(0, total) : 0;
  const completed = Number.isFinite(value)
    ? Math.min(target, Math.max(0, value))
    : 0;
  const percentage = target > 0 ? (completed / target) * 100 : 0;

  return {
    target,
    completed,
    percentage,
    percentLabel: Math.round(percentage),
  };
}
