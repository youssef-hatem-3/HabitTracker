# Monthly plan, habit, and daily completion models

Import these types through `@/types`. They describe data only; ID creation,
runtime validation, editing, and persistence are separate work. Local date
utilities are available through `@/utils`, as documented below.
TypeScript constrains month numbers and daily recurrence, but does not validate
date strings, relationships, version ranges, or year values at runtime.

## Ownership and identity

- `MonthlyPlan` identifies one Gregorian year and month. Months are 1–12; years
  must be positive integers. Allow only one active plan per year/month.
- `Habit.planId` references its owning plan. The habit owns its embedded
  `Schedule` and `HabitDefinitionVersion` records. Plans do not repeat habit IDs.
- Assign stable IDs when records are created, independently of names, array
  positions, and dates. Preserve plan, habit, and schedule IDs during edits.
  A new definition version receives a new ID; retain earlier version IDs.
- Copying into another month creates new plan, habit, schedule, and version
  records with new IDs. Completion history is never copied.

## Calendar dates and history

`HabitDate` represents a valid local calendar day as `YYYY-MM-DD`, without a
time or UTC conversion. Existing `createdAt` and optional `archivedAt` fields
continue to use calendar dates; they are not timestamp strings.

A daily schedule includes both `startDate` and `endDate`. The dates must be
ordered and belong to the owning plan's month. A full-month habit spans the
first through last day, including February 29 in a leap year. Eligibility for
historical dates comes from the schedule; `archivedAt` is lifecycle metadata.

A habit has at least one definition version. Each version includes
`effectiveFrom` and, when supplied, `effectiveTo`. These bounds are inclusive;
an omitted end runs through the schedule's end. Versions have nonempty names,
stay within the schedule, and cover its days without gaps or overlaps.

For an edit effective November 15, the earlier version ends November 14 and
the new version starts November 15. The habit ID stays the same, preserving
the meaning of completion records keyed by habit ID and local date.

```ts
import type { Habit, MonthlyPlan } from '@/types';

const plan: MonthlyPlan = {
  id: 'plan-2026-nov',
  year: 2026,
  month: 11,
};

const habit: Habit = {
  id: 'habit-reading',
  planId: plan.id,
  createdAt: '2026-11-01',
  schedule: {
    id: 'schedule-reading',
    recurrence: 'daily',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
  },
  versions: [
    {
      id: 'definition-reading-original',
      name: 'Read 10 pages',
      effectiveFrom: '2026-11-01',
      effectiveTo: '2026-11-14',
    },
    {
      id: 'definition-reading-renamed',
      name: 'Read 20 pages',
      effectiveFrom: '2026-11-15',
    },
  ],
};
```

For November 14, a future date resolver selects `Read 10 pages`; for November
15, it selects `Read 20 pages`. `HabitCard` receives the resolved `{ id, name }`
for the displayed day, with completion supplied independently.

## Local calendar-date utilities

Import `formatLocalDate`, `parseHabitDate`, and `isValidHabitDate` through
`@/utils`. Keys use exactly `YYYY-MM-DD`, with Gregorian years `0001`–`9999`.
The parser validates month lengths and leap years without creating a `Date`.
Whitespace, timestamp strings, missing padding, and impossible dates are rejected.

```ts
import { formatLocalDate, isValidHabitDate, parseHabitDate } from '@/utils';

// Uses the device's local year/month/day, even near midnight.
const key = formatLocalDate(new Date(2026, 10, 24, 0, 30)); // '2026-11-24'
if (key !== null) {
  // Safe to use as a calendar-day key.
}

const parts = parseHabitDate('2024-02-29'); // { year: 2024, month: 2, day: 29 }
if (parts !== null) {
  // parts.month uses the 1–12 MonthNumber type.
}

parseHabitDate('2026-02-30'); // null
isValidHabitDate('2026-02-30'); // false
formatLocalDate(new Date(Number.NaN)); // null
```

Formatting returns `null` for an invalid `Date` or a local year outside the
supported range. Parsing returns `null` for invalid input; validation returns
`false`. Callers must handle these results before saving or displaying dates.
These helpers do not mutate inputs or convert to UTC. Keys contain no timezone;
formatting uses the device's current local timezone. Do not create day keys with
`toISOString()` or interpret a key with `new Date(key)`.

## Daily completions

`DailyCompletion` stores a check-in independently of the habit definition. Its
identity is the pair `(habitId, date)`; it has no generated ID, plan ID, or copy
of the habit's name, schedule, or definition version. `HabitCompletion` remains
available as a deprecated alias with the same shape for existing callers.

`date` is the local calendar day being checked off. `completedAt` is a
caller-supplied ISO 8601 UTC timestamp of the check-in. They serve different
purposes: a check-in for a past day keeps that day's key, and a UTC timestamp
may fall on a different calendar day from the local key. Never derive the key
from `completedAt`.

```ts
import type { DailyCompletion } from '@/types';
import type { HabitRepository } from '@/storage';

async function recordCheckIn(repository: HabitRepository): Promise<void> {
  const completion: DailyCompletion = {
    habitId: 'habit-reading',
    date: '2026-11-15',
    completedAt: '2026-11-15T22:30:00.000Z',
  };

  await repository.saveCompletion(completion);
  await repository.saveCompletion({
    ...completion,
    completedAt: '2026-11-15T22:35:00.000Z',
  });
  // The stored completedAt remains '2026-11-15T22:30:00.000Z'.

  await repository.removeCompletion(completion.habitId, completion.date);
  await repository.removeCompletion(completion.habitId, completion.date);
  // Removing an absent key succeeds without changes.

  await repository.saveCompletion({
    ...completion,
    completedAt: '2026-11-15T22:40:00.000Z',
  });
  // This new check-in stores '2026-11-15T22:40:00.000Z'.
}
```

## Repository contract

Import `HabitRepository` through `@/storage`. The interface is independent of a
storage provider; its types and documentation specify provider obligations,
without implementing persistence or runtime validation.

| Method | Required behavior |
| --- | --- |
| `getMonthlyPlans()` | Return all saved plans. |
| `saveMonthlyPlan(plan)` | Create or replace by stable ID; keep only one plan per year/month and preserve completion history. |
| `getHabits(planId?)` | Return all habits when omitted; otherwise return only habits belonging to that plan. |
| `saveHabit(habit)` | Create or replace by stable ID, preserving completion history. |
| `getCompletions(date)` | Return only records for this local day, without duplicate `(habitId, date)` keys. |
| `saveCompletion(completion)` | Insert if absent; otherwise succeed without changing the original timestamp, including concurrent duplicate saves. |
| `removeCompletion(habitId, date)` | Remove only this key; succeed without changes if absent. |

Reads with no matching records resolve to empty arrays. Storage failures reject
promises. Completion writes affect only the specified habit/date; they must not
change plan or habit definitions. A save after removal creates a new check-in
with the newly supplied timestamp. Providers must use the supplied local date
key without UTC conversion and preserve the domain invariants above.

### Adapter acceptance scenarios

When implementing a provider, verify these behaviors against that provider:

- Plan and habit saves replace records with the same stable ID; a distinct
  plan cannot introduce a second plan for the same year/month.
- Habit reads return all plans' habits when no filter is provided, only the
  selected plan's habits when filtered, and an empty array for an unknown plan.
- Repeated completion saves with different timestamps retain exactly one record
  and the first timestamp. Concurrent saves also retain one record and preserve
  whichever save first created it.
- Removing an existing key and then removing it again both succeed. A subsequent
  save records the new timestamp.
- Two habits on one day and one habit on two days remain independent through
  saves and removals. Date reads never include another day's records.
- Local keys remain unchanged even when their day differs from the UTC timestamp.
- Plan and habit definition edits preserve all prior completion records.
- Empty reads return arrays, and storage failures reject rather than reporting
  successful writes or empty data.

The on-device adapter belongs to HAB-51, corruption handling and runtime
validation to HAB-52, and persistence/restart verification to HAB-53. These
contracts add no storage implementation or calendar navigation helpers.
