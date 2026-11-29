import type {
  DailyCompletion,
  Habit,
  HabitDate,
  HabitId,
  MonthlyPlan,
  MonthlyPlanId,
} from '@/types';

/**
 * The only persistence boundary for plans, habits, and daily completions.
 *
 * Features may cache data for rendering, but must read and write through this
 * contract so storage remains the canonical source of persisted habit data.
 * Reads with no matches resolve to empty arrays. Storage failures reject the
 * returned promise. Providers must preserve the domain invariants in @/types.
 */
export interface HabitRepository {
  getMonthlyPlans(): Promise<readonly MonthlyPlan[]>;
  /**
   * Create or replace by stable ID, allowing only one plan per year/month.
   * Preserve existing completion history.
   */
  saveMonthlyPlan(plan: MonthlyPlan): Promise<void>;

  /** Return all habits, or only those owned by the supplied plan ID. */
  getHabits(planId?: MonthlyPlanId): Promise<readonly Habit[]>;
  /** Create or replace by stable ID. Preserve existing completion history. */
  saveHabit(habit: Habit): Promise<void>;

  /** Return only the requested local day's records, with no duplicate keys. */
  getCompletions(date: HabitDate): Promise<readonly DailyCompletion[]>;
  /**
   * Insert by (habitId, date). An existing key is a no-op: preserve its original
   * completedAt, including under concurrent duplicate saves. Do not change
   * definitions or records for other habits/dates, or derive date from the
   * timestamp. After removal, a new save stores its supplied timestamp.
   */
  saveCompletion(completion: DailyCompletion): Promise<void>;
  /** Remove only this key. A missing key succeeds without changes. */
  removeCompletion(habitId: HabitId, date: HabitDate): Promise<void>;
}
