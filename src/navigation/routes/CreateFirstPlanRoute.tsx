import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CreateFirstPlanScreen } from '@/features/monthly-plans';
import type { RootStackParamList } from '../types';

export function CreateFirstPlanRoute({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'CreateFirstPlan'>) {
  return (
    <CreateFirstPlanScreen
      onExplore={() =>
        navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] })
      }
    />
  );
}
