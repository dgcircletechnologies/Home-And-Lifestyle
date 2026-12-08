import React from 'react';
import { View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { AppButton } from './AppButton';
import { AppText } from './AppText';
export function PolicyQuestions() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  return <View style={{ marginTop: 22, padding: 20, borderRadius: theme.radii.xl, backgroundColor: theme.colors.surfaceMuted, alignItems: 'flex-start', gap: 8 }}>
    <AppText variant="eyebrow">NEED A HAND?</AppText><AppText variant="sectionHeading">We’d love to help.</AppText>
    <AppText variant="body">Reach out and we’ll help you find the answer.</AppText>
    <AppButton onPress={() => navigation.navigate('Contact')} style={{ marginTop: 6 }}>Contact Support →</AppButton>
  </View>;
}
