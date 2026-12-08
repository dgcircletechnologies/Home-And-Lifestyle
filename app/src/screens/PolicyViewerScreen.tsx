import React from 'react';
import { View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { theme } from '../config/theme';
import type { PolicyType, StoreStackParams } from '../navigation';
import { usePublicSettings } from '../hooks/usePublicSettings';
import { AppText } from '../components/AppText';
import { PolicyLayout } from '../components/PolicyLayout';
import { PolicyQuestions } from '../components/PolicyQuestions';
import { PolicySection } from '../components/PolicySection';
import { StoreContactDetails } from '../components/StoreContactDetails';
type Section = { title: string; paragraphs: string[] };
const policies: Record<PolicyType, { title: string; subtitle: string; sections: Section[] }> = {
  shipping: { title: 'Shipping & Delivery', subtitle: 'A little care, all the way to your door.', sections: [
    { title: 'Where we deliver', paragraphs: ['We deliver across India to valid six-digit PIN codes by default. A small number of restricted PIN codes may be unavailable; checkout will let you know if your address cannot be served.'] },
    { title: 'Shipping charges', paragraphs: ['Shipping is included in the product cost. There is no separate shipping charge at checkout.'] },
    { title: 'Dispatch & delivery', paragraphs: ['Dispatch and delivery estimates depend on the item, destination and carrier. We’ll share available estimates during your order journey. Exact standard windows are being confirmed before launch; please do not rely on a fixed date until one is shown for your order.', 'Large and fragile pieces, including décor and kitchenware, receive packaging suited to their size and material. Multiple items may need separate protective wrapping.'] },
    { title: 'If a parcel arrives damaged', paragraphs: ['Keep the item and its packaging, and contact us as soon as possible with your order number, photos of the outer parcel and item, and an unboxing video if you have one. Please do not discard packaging until our team has reviewed the issue.'] },
  ] },
  returns: { title: 'Cancellation, Returns & Refunds', subtitle: 'We want your order to arrive just right.', sections: [
    { title: 'Cancellation requests', paragraphs: ['If you need to change your plans, contact support with your order number promptly. There is currently no self-service cancellation action in your account. We’ll review requests while an order is still before dispatch; once it is packed or dispatched, cancellation may no longer be possible. The exact cut-off and any exceptions are being confirmed.'] },
    { title: 'Damaged, defective or incorrect items', paragraphs: ['Contact us if you receive a damaged, defective or incorrect item. Please share your order number, clear photos of the product and parcel, and an unboxing video if available, particularly for fragile décor. Keep all packaging while we review the issue.', 'Our team will assess the evidence and advise whether a replacement, return or refund is available. Eligibility windows, exclusions, collection arrangements and treatment of change-of-mind requests are under review and will be published before launch.'] },
    { title: 'Refunds', paragraphs: ['Where a refund is approved, it is intended to return to the original online payment method used through Razorpay. Processing and bank credit times vary; the approved timing will be published before launch. We’ll share the outcome with you after review.'] },
  ] },
  privacy: { title: 'Privacy Policy', subtitle: 'A clear view of the information used to serve you.', sections: [
    { title: 'Information we collect', paragraphs: ['When you shop or create an account, we use details such as your name, email, phone number, saved shipping and billing addresses, order and payment status, and any reviews you submit. We use these details to run your account, fulfil orders, respond to requests and moderate submitted reviews.'] },
    { title: 'Payments', paragraphs: ['Online payments are handled through Razorpay. We receive the payment result and transaction references needed to manage an order; card and UPI credentials are not stored on our servers.'] },
    { title: 'App storage', paragraphs: ['We use secure app storage for account sessions and local device storage to remember a guest cart. Removing app data may remove a guest cart or sign you out.'] },
    { title: 'Sharing, retention & your choices', paragraphs: ['Information may be shared with payment and delivery partners where needed to process your order. Account and order records are retained as needed for service, security and applicable recordkeeping. Contact support to ask about your data, request a correction or discuss deletion where applicable.', 'Details of retention periods, service providers and any optional analytics or marketing use require business review before launch.'] },
  ] },
  terms: { title: 'Terms & Conditions', subtitle: 'The practical details of shopping with us.', sections: [
    { title: 'Using this store', paragraphs: ['Use the storefront lawfully and provide accurate account and delivery details. Keep your sign-in credentials private and tell us if you suspect unauthorised account use.'] },
    { title: 'Products, prices & availability', paragraphs: ['Prices are shown in Indian rupees (INR). Availability and the final total are checked during checkout. Product descriptions and photographs aim to show each piece fairly, but natural materials, handcrafted finishes, lighting and screens can produce small variations in colour, grain or texture.'] },
    { title: 'Offers & payments', paragraphs: ['Promotions apply only when their stated eligibility, dates and stock conditions are met. Some coupon codes apply in the cart rather than on product listings. Checkout currently accepts online payment through Razorpay; a submitted order is subject to successful payment confirmation and stock checks.'] },
    { title: 'Content & governing law', paragraphs: ['Store text, photographs, designs and marks belong to their respective owners and should not be reused without permission. These draft terms are intended to be governed by Indian law. The final dispute process and jurisdiction will be confirmed before launch.'] },
  ] },
};
export function PolicyViewerScreen() {
  const { params } = useRoute<RouteProp<StoreStackParams, 'PolicyViewer'>>();
  const { settings } = usePublicSettings();
  const policy = policies[params.type] ?? policies.shipping;
  return <PolicyLayout title={policy.title} subtitle={policy.subtitle}>
    {policy.sections.map(section => <PolicySection key={section.title} title={section.title}>
      <View style={{ gap: 10 }}>{section.paragraphs.map(paragraph => <AppText key={paragraph} variant="body">{paragraph}</AppText>)}</View>
    </PolicySection>)}
    <PolicyQuestions />
    {settings ? <View style={{ marginTop: 22, paddingTop: 18, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
      <AppText variant="sectionHeading" style={{ marginBottom: 10 }}>Questions about this policy?</AppText>
      <StoreContactDetails settings={settings} showHours={false} />
    </View> : null}
  </PolicyLayout>;
}
