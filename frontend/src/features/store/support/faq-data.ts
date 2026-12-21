export const faqGroups: readonly { title: string; items: readonly (readonly [string, string])[] }[] = [
  { title: 'Orders & Payments', items: [ ['Which currency are prices in?', 'All prices and checkout totals are in Indian rupees (INR).'], ['How can I pay?', 'Checkout currently uses Razorpay for secure online payments. Available methods are shown by Razorpay during payment.'], ['My payment failed. What should I do?', 'Open My Orders and use the retry payment action on an eligible unpaid order. Check its latest status before trying again to avoid duplicate attempts.'] ] },
  { title: 'Shipping & Delivery', items: [ ['Do you deliver across India?', 'We deliver to valid six-digit Indian PIN codes by default, apart from restricted PIN codes shown as unavailable at checkout.'], ['Is shipping charged separately?', 'No. Shipping is included in the product cost and the separate shipping charge at checkout is zero.'], ['When will my order arrive?', 'Timing depends on the product and destination. Exact standard dispatch and delivery windows are under review; use the estimate shown for your order when available.'] ] },
  { title: 'Cancellations, Returns & Refunds', items: [ ['Can I cancel an order?', 'Contact support promptly with your order number. There is no self-service cancellation action, and packed or dispatched orders may no longer be cancellable. The exact cut-off is under review.'], ['What if something arrives damaged or incorrect?', 'Keep the product and packaging, then contact us with your order number and clear photos. An unboxing video is helpful for fragile pieces. Eligibility and replacement arrangements are being finalised.'], ['How are approved refunds paid?', 'Approved refunds are intended to go back to the original online payment method through Razorpay. The processing timeline is being finalised.'] ] },
  { title: 'Products & Care', items: [ ['Will handcrafted pieces look exactly like the photos?', 'Natural materials and handmade finishes can vary slightly in colour, grain and texture. We aim to show each item accurately.'], ['Where can I find care instructions?', 'Check the product detail page for available material and care information. If you need more detail, contact us before ordering.'] ] },
  { title: 'Coupons & Accounts', items: [ ['Where do I apply a coupon?', 'Enter an eligible coupon in the cart. Cart-only coupons do not change the price displayed on product cards.'], ['Can I save and edit delivery addresses?', 'Signed-in customer accounts can manage saved shipping and billing addresses from the account area.'] ] },
];

export const homeFaqQuestions = [
  'Do you deliver across India?',
  'Is shipping charged separately?',
  'How can I pay?',
  'What if something arrives damaged or incorrect?',
  'Where can I find care instructions?',
  'Can I save and edit delivery addresses?',
] as const;

export const homeFaqItems = homeFaqQuestions.map(question => {
  const item = faqGroups.flatMap(group => group.items).find(([candidate]) => candidate === question);
  if (!item) throw new Error(`Missing FAQ: ${question}`);
  return item;
});
