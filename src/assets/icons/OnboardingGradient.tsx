import { useId } from 'react';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '@/theme';

export function OnboardingGradient({ step }: { step: number }) {
  const gradientId = `onboarding-${useId().replace(/:/g, '')}`;

  return (
    <Svg width="100%" height="100%" viewBox="0 0 192 192" accessible={false}>
      <Defs>
        <LinearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
          <Stop
            offset="0%"
            stopColor={
              step === 1 ? colors.secondaryContainer : colors.primaryContainer
            }
          />
          <Stop offset="50%" stopColor={colors.surfaceCard} />
          <Stop
            offset="100%"
            stopColor={
              step === 2
                ? colors.streakAmberSubtle
                : step === 1
                ? colors.primaryContainer
                : colors.secondaryContainer
            }
          />
        </LinearGradient>
      </Defs>
      <Rect width={192} height={192} rx={24} fill={`url(#${gradientId})`} />
    </Svg>
  );
}
