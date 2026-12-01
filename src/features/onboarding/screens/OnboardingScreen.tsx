import { useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Icon } from '@/components/ui';
import { colors } from '@/theme';
import { OnboardingIllustration } from '../components/OnboardingIllustration';
import { onboardingSteps } from '../constants';

export interface OnboardingScreenProps {
  /** Called once on Skip or the final action; the app owns subsequent routing. */
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const completed = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const current = onboardingSteps[step];
  const { fontScale } = useWindowDimensions();
  const stackedActions = fontScale > 1.3;

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    AccessibilityInfo.announceForAccessibility(
      `Step ${step + 1} of 3. ${current.title}.`,
    );
  }, [step, current.title]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (step === 0) {
          return false;
        }
        setStep(step - 1);
        return true;
      },
    );
    return () => subscription.remove();
  }, [step]);

  const complete = () => {
    if (!completed.current) {
      completed.current = true;
      onComplete();
    }
  };

  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={['top', 'left', 'right', 'bottom']}
    >
      <View className="w-full max-w-[440px] flex-1 self-center px-6 pb-4 pt-3">
        <View className="flex-row items-center justify-between gap-4">
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Onboarding progress"
            accessibilityValue={{
              min: 1,
              max: 3,
              now: step + 1,
              text: `Step ${step + 1} of 3`,
            }}
            className="flex-row items-center gap-1.5"
          >
            {onboardingSteps.map((item, index) => (
              <View
                key={item.title}
                className={`h-2 rounded-full ${
                  index === step ? 'w-6 bg-primary' : 'w-2 bg-outline'
                }`}
              />
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            onPress={complete}
            className="min-h-11 min-w-11 items-center justify-center px-1 active:opacity-70"
          >
            <Text className="font-body-semibold text-xs text-text-secondary">
              Skip
            </Text>
          </Pressable>
        </View>

        <ScrollView
          ref={scroll}
          contentInsetAdjustmentBehavior="never"
          contentContainerClassName="flex-grow justify-center py-6"
          className="flex-1"
        >
          <View className="items-center gap-6">
            <OnboardingIllustration step={step} />
            <View className="w-full items-center gap-3 px-2">
              <View
                className={`self-center rounded-full px-3 py-1 ${
                  step === 1 ? 'bg-secondary-container' : 'bg-primary-container'
                }`}
              >
                <Text
                  className={`text-center font-body-semibold text-xs leading-4 ${
                    step === 1 ? 'text-secondary' : 'text-primary'
                  }`}
                >
                  {current.badge}
                </Text>
              </View>
              <Text
                accessibilityRole="header"
                accessibilityLabel={`${current.heading[0]} ${current.heading[1]}`}
                className="text-center font-heading text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-text"
              >
                {current.heading[0]}
                {'\n'}
                <Text
                  className={step === 1 ? 'text-secondary' : 'text-primary'}
                >
                  {current.heading[1]}
                </Text>
              </Text>
              <Text className="text-center font-body text-sm leading-[23px] text-text-secondary">
                {current.description}
              </Text>
            </View>
          </View>
        </ScrollView>

        <View
          className={`${
            stackedActions ? 'flex-col' : 'flex-row'
          } items-center gap-3 pt-2`}
        >
          {step > 0 && (
            <Button
              label="Back"
              variant="secondary"
              size="lg"
              fullWidth={stackedActions}
              onPress={() => setStep(step - 1)}
              className={stackedActions ? '' : 'shrink-0'}
            />
          )}
          <Button
            label={current.action}
            size="lg"
            fullWidth={stackedActions}
            onPress={
              step === onboardingSteps.length - 1
                ? complete
                : () => setStep(step + 1)
            }
            trailingIcon={
              <Icon name="arrow_forward" size={18} color={colors.onPrimary} />
            }
            className={stackedActions ? '' : 'flex-1'}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
