import React, { useState } from 'react';
import { LayoutAnimation, Pressable, View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { theme } from '../config/theme';
import { AppText } from '../components/AppText';
import { PolicyLayout } from '../components/PolicyLayout';
import { PolicyQuestions } from '../components/PolicyQuestions';
import { PolicySection } from '../components/PolicySection';
const groups: { title: string; items: [string, string][] }[] = [
  { title: 'Orders & Payments', items: [
    ['Which currency are prices in?', 'All prices and checkout totals are in Indian rupees (INR).'],
    ['How can I pay?', 'Checkout currently uses Razorpay for secure online payments. Available methods are shown by Razorpay during payment.'],
    ['My payment failed. What should I do?', 'Open My Orders and use the retry payment action on an eligible unpaid order. Check its latest status before trying again to avoid duplicate attempts.'],
  ] },
  { title: 'Shipping & Delivery', items: [
    ['Do you deliver across India?', 'We deliver to valid six-digit Indian PIN codes by default, apart from restricted PIN codes shown as unavailable at checkout.'],
    ['Is shipping charged separately?', 'No. Shipping is included in the product cost and the separate shipping charge at checkout is zero.'],
    ['When will my order arrive?', 'Timing depends on the product and destination. Exact standard dispatch and delivery windows are under review; use the estimate shown for your order when available.'],
  ] },
  { title: 'Cancellations, Returns & Refunds', items: [
    ['Can I cancel an order?', 'Contact support promptly with your order number. There is no self-service cancellation action, and packed or dispatched orders may no longer be cancellable. The exact cut-off is under review.'],
    ['What if something arrives damaged or incorrect?', 'Keep the product and packaging, then contact us with your order number and clear photos. An unboxing video is helpful for fragile pieces. Eligibility and replacement arrangements are being finalised.'],
    ['How are approved refunds paid?', 'Approved refunds are intended to go back to the original online payment method through Razorpay. The processing timeline is being finalised.'],
  ] },
  { title: 'Products & Care', items: [
    ['Will handcrafted pieces look exactly like the photos?', 'Natural materials and handmade finishes can vary slightly in colour, grain and texture. We aim to show each item accurately.'],
    ['Where can I find care instructions?', 'Check the product detail page for available material and care information. If you need more detail, contact us before ordering.'],
  ] },
  { title: 'Coupons & Accounts', items: [
    ['Where do I apply a coupon?', 'Enter an eligible coupon in the cart. Cart-only coupons do not change the price displayed on product cards.'],
    ['Can I save and edit delivery addresses?', 'Signed-in customer accounts can manage saved shipping and billing addresses from the account area.'],
  ] },
];
export function FAQScreen() {
  const [open, setOpen] = useState<string | null>(null);
  return <PolicyLayout eyebrow="GOOD TO KNOW" title="Frequently Asked Questions" subtitle="A few answers to make shopping feel simpler.">
    {groups.map(group => <PolicySection key={group.title} title={group.title}><View>{group.items.map(([question, answer]) => {
      const expanded = open === question;
      return <View key={question} style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setOpen(expanded ? null : question); }}
          style={{ minHeight: 50, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <AppText variant="bodyMedium" style={{ flex: 1, color: theme.colors.ink }}>{question}</AppText>
          {expanded ? <ChevronUp color={theme.colors.accent} size={18} strokeWidth={1.7} />
            : <ChevronDown color={theme.colors.accent} size={18} strokeWidth={1.7} />}
        </Pressable>
        {expanded ? <AppText variant="body" style={{ paddingBottom: 14, fontSize: 14, lineHeight: 22 }}>{answer}</AppText> : null}
      </View>;
    })}</View></PolicySection>)}
    <PolicyQuestions />
  </PolicyLayout>;
}
