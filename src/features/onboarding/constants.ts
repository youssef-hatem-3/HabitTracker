export const onboardingBarHeights = [56, 48, 32, 64, 56] as const;

export const onboardingHabitNames = ['Read Quran', 'Workout 45m'] as const;

export const onboardingSteps = [
  {
    title: 'Welcome',
    badge: 'Welcome to HabitFlow',
    heading: ['Small Habits.', 'Big Changes.'],
    description:
      'Build lasting routines through\nintentional monthly habit plans\ndesigned for sustainable daily focus.',
    action: 'Get Started',
  },
  {
    title: 'Plan Your Month',
    badge: 'Monthly Habit Architecture',
    heading: ['One Plan.', 'Every Day.'],
    description:
      'Set your core habits once for an entire calendar month. They repeat automatically every day of the month without daily recreation.',
    action: 'Continue',
  },
  {
    title: 'Track Your Growth',
    badge: 'Analytics & Mastery',
    heading: ['See How Far', "You've Come."],
    description:
      'Celebrate perfect 100% days, track monthly streaks, and explore interactive calendar heatmaps of your personal journey.',
    action: 'Create My First Plan',
  },
] as const;
