import { OrderInvoice } from '../../../../../features/orders/order-invoice';

export default async function OrderInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderInvoice id={id} />;
}
