import React, { useState } from 'react';
import { LayoutAnimation, Pressable, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { StoreStackParams } from '../navigation';
import { faqGroups } from '../screens/FAQScreen';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

const questions = [
  'Do you deliver across India?', 'Is shipping charged separately?', 'How can I pay?',
  'What if something arrives damaged or incorrect?', 'Where can I find care instructions?',
  'Can I save and edit delivery addresses?',
];
const answers = questions.map(question => faqGroups.flatMap(group => group.items).find(item => item[0] === question)).filter((item): item is [string, string] => !!item);
export function HomeFaqSection() {
  const navigation = useNavigation<NavigationProp<StoreStackParams>>();
  const [open, setOpen] = useState<string | null>(null);
  return <View style={{ backgroundColor: theme.colors.white, paddingHorizontal: 16, paddingVertical: 34 }}>
    <AppText variant="eyebrow">GOOD TO KNOW</AppText>
    <AppText accessibilityRole="header" style={{ fontFamily: theme.fonts.cormorantBold, fontSize: 34, color: theme.colors.charcoal,
      marginBottom: 16 }}>Frequently Asked <AppText style={{ fontFamily: theme.fonts.cormorantBoldItalic, fontSize: 34 }}>Questions</AppText></AppText>
    {answers.map(([question, answer]) => <View key={question} style={{ borderBottomWidth: 1, borderColor: theme.colors.softBeige }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === question }}
        onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setOpen(open === question ? null : question); }}
        style={{ minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
        <AppText style={{ flex: 1, fontFamily: theme.fonts.manropeSemiBold, fontSize: 17, color: theme.colors.charcoal }}>{question}</AppText>
        <AppText style={{ fontSize: 27, color: theme.colors.caramelBrown }}>{open === question ? '−' : '+'}</AppText>
      </Pressable>
      {open === question ? <AppText variant="body" style={{ paddingBottom: 14 }}>{answer}</AppText> : null}
    </View>)}
    <AppButton variant="outline" style={{ marginTop: 20 }} onPress={() => navigation.navigate('FAQ')}>View All FAQs →</AppButton>
  </View>;
}
