import type { HabitDate, HabitId } from './habit';

/**
 * An independent check-in identified by (habitId, date), with no separate ID.
 * Repeated saves for that key preserve the first recorded completion timestamp.
 */
export interface DailyCompletion {
  habitId: HabitId;
  /** A valid local YYYY-MM-DD calendar key, independent of completedAt. */
  date: HabitDate;
  /** Caller-supplied ISO 8601 UTC timestamp of the check-in. */
  completedAt: string;
}
