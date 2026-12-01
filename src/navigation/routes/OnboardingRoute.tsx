import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { OnboardingScreen } from '@/features/onboarding';
import type { RootStackParamList } from '../types';

export function OnboardingRoute({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Onboarding'>) {
  return (
    <OnboardingScreen
      onComplete={() =>
        navigation.reset({
          index: 0,
          routes: [{ name: 'CreateFirstPlan' }],
        })
      }
    />
  );
}
