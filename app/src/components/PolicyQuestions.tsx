import React from 'react';
import { View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
export function PolicyQuestions() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  return <View style={{ marginTop: 22, padding: 20, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DFD0BC', ...theme.shadows.card, alignItems: 'flex-start', gap: 8 }}>
    <AppText variant="eyebrow">NEED A HAND?</AppText><AppText variant="sectionHeading">We’d love to help.</AppText>
    <AppText variant="body">Reach out and we’ll help you find the answer.</AppText>
    <AppButton size="lg" onPress={() => navigation.navigate('Contact')} style={{ marginTop: 6 }}
      contentStyle={{ paddingHorizontal: 26, paddingVertical: 14 }} textStyle={{ fontSize: 16 }}>Contact Support →</AppButton>
  </View>;
}
