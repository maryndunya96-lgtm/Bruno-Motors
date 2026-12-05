import { Slot } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { PublicFooter } from '@/components/navigation/PublicFooter';
import { PublicHeader } from '@/components/navigation/PublicHeader';

export default function PublicLayout() {
  return (
    <View className="flex-1 bg-white">
      <PublicHeader />
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <Slot />
        <PublicFooter />
      </ScrollView>
    </View>
  );
}
