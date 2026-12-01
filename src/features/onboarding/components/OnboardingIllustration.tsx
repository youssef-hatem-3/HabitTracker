import { Text, View } from 'react-native';

import { OnboardingGradient } from '@/assets/icons';
import { Icon } from '@/components/ui';
import { colors } from '@/theme';
import { onboardingBarHeights, onboardingHabitNames } from '../constants';

/** Decorative examples from Stitch, not live plan or analytics data. */
export function OnboardingIllustration({ step }: { step: number }) {
  return (
    <View className="h-48 w-48 shrink-0 items-center justify-center rounded-3xl border border-outline bg-surface-card p-4 shadow-md">
      <View className="absolute inset-0">
        <OnboardingGradient step={step} />
      </View>
      {step === 0 ? (
        <View className="h-24 w-24 items-center justify-center rounded-2xl bg-primary shadow-md">
          <Icon name="energy_savings_leaf" size={48} color={colors.onPrimary} />
        </View>
      ) : step === 1 ? (
        <View className="w-full gap-2 rounded-xl border border-outline bg-surface-card p-3 shadow-sm">
          <View className="flex-row items-center justify-between gap-1">
            <Text
              maxFontSizeMultiplier={1}
              className="font-body-semibold text-[9px] text-secondary"
            >
              NOVEMBER 2026
            </Text>
            <Text
              maxFontSizeMultiplier={1}
              className="font-body-semibold text-[9px] text-primary"
            >
              30 DAYS
            </Text>
          </View>
          {onboardingHabitNames.map(name => (
            <View key={name} className="flex-row items-center gap-1.5">
              <View className="h-3.5 w-3.5 items-center justify-center rounded-sm bg-primary">
                <Icon name="check" size={10} color={colors.onPrimary} />
              </View>
              <Text
                maxFontSizeMultiplier={1}
                className="font-body text-xs text-text"
              >
                {name}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <View className="w-full gap-2 rounded-xl border border-outline bg-surface-card p-3 shadow-sm">
          <View className="h-16 flex-row items-end justify-center gap-1.5">
            {onboardingBarHeights.map((height, index) => (
              <View
                key={index}
                style={{ height }}
                className={`w-3 rounded-t-sm ${
                  index === 2 ? 'bg-partial-green' : 'bg-primary'
                }`}
              />
            ))}
          </View>
          <Text
            maxFontSizeMultiplier={1}
            className="text-center font-body-semibold text-[10px] text-primary"
          >
            84% Consistency • 7-Day Streak 🔥
          </Text>
        </View>
      )}
    </View>
  );
}
