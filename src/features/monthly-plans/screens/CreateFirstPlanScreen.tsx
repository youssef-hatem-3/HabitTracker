import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Icon } from '@/components/ui';
import { colors } from '@/theme';

/** Entry placeholder for HAB-18; this screen creates no plan or completion data. */
export function CreateFirstPlanScreen({
  onExplore,
}: {
  onExplore: () => void;
}) {
  return (
    <SafeAreaView
      className="flex-1 bg-background"
      edges={['left', 'right', 'bottom']}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerClassName="flex-grow justify-center p-6"
      >
        <View className="w-full max-w-[440px] items-center gap-6 self-center">
          <View className="h-32 w-32 items-center justify-center rounded-3xl border border-primary/20 bg-primary-container">
            <Icon name="calendar_month" size={60} />
          </View>
          <Text
            accessibilityRole="header"
            className="text-center font-heading text-2xl font-bold leading-[30px] text-text"
          >
            Create your first plan
          </Text>
          <Text className="text-center font-body text-base leading-6 text-text-secondary">
            Build a month of small, consistent steps.
          </Text>
          <Button
            label="Explore HabitFlow"
            size="lg"
            fullWidth
            onPress={onExplore}
            trailingIcon={
              <Icon name="arrow_forward" size={18} color={colors.onPrimary} />
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
