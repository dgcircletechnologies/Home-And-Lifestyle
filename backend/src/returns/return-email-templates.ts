import { EMAIL_FOOTER_STYLE } from '../email/email-theme';
import { escapeHtml, formatInr, formatIstDate } from '../orders/order-email-templates';
import type { ReturnStatus } from '../../generated/prisma/client';

export interface ReturnEmailData {
  storeName: string;
  supportEmail?: string | null;
  supportPhone?: string | null;
  frontendUrl: string;
  customerName: string;
  returnNumber: string;
  orderNumber: string;
  orderId: string;
  status: ReturnStatus;
  reasonLabel: string;
  resolutionLabel: string;
  refundAmountPaise: number;
  items: Array<{ productName: string; sku: string; quantity: number }>;
  adminNote?: string | null;
  pickupDate?: Date | null;
  refundReference?: string | null;
}

const statusCopy: Record<
  Exclude<ReturnStatus, 'CANCELLED'>,
  { subjectPrefix: string; heading: string; badge: string; message: string }
> = {
  REQUESTED: {
    subjectPrefix: 'Return request received',
    heading: 'We’ve received your return request',
    badge: 'Requested',
    message: 'Our team is reviewing your return request and will update you shortly.',
  },
  APPROVED: {
    subjectPrefix: 'Return request approved',
    heading: 'Your return request is approved',
    badge: 'Approved',
    message: 'Your return has been approved. We will schedule a pickup or share next steps soon.',
  },
  PICKUP_SCHEDULED: {
    subjectPrefix: 'Return pickup scheduled',
    heading: 'Your return pickup is scheduled',
    badge: 'Pickup Scheduled',
    message: 'Please keep the items packed securely in their original or protective packaging.',
  },
  ITEM_RECEIVED: {
    subjectPrefix: 'Return item received',
    heading: 'We’ve received your returned item(s)',
    badge: 'Item Received',
    message: 'Our quality team has received the package and is processing your resolution.',
  },
  COMPLETED: {
    subjectPrefix: 'Return completed',
    heading: 'Your return is complete',
    badge: 'Completed',
    message: 'Your return has been resolved and closed. Thank you for shopping with us.',
  },
  REJECTED: {
    subjectPrefix: 'Update on your return request',
    heading: 'Your return request could not be approved',
    badge: 'Rejected',
    message: 'Please review the note from our support team below for details.',
  },
};

export function returnStatusEmail(data: ReturnEmailData): { subject: string; text: string; html: string } {
  const copy = statusCopy[data.status as Exclude<ReturnStatus, 'CANCELLED'>] ?? statusCopy.REQUESTED;
  const orderUrl = `${data.frontendUrl.replace(/\/$/, '')}/account/orders/${encodeURIComponent(data.orderId)}`;
  const subject = `${copy.subjectPrefix} — ${data.returnNumber} (Order #${data.orderNumber})`;

  const itemLinesText = data.items.map(i => `- ${i.productName} (${i.sku}) × ${i.quantity}`).join('\n');
  const textParts = [
    `Hi ${data.customerName},`,
    '',
    copy.heading,
    copy.message,
    '',
    `Return Number: ${data.returnNumber}`,
    `Order Number: ${data.orderNumber}`,
    `Status: ${copy.badge}`,
    `Reason: ${data.reasonLabel}`,
    `Resolution: ${data.resolutionLabel}`,
    `Refund Amount: ${formatInr(data.refundAmountPaise)}`,
    data.pickupDate ? `Pickup Date: ${formatIstDate(data.pickupDate)}` : null,
    data.refundReference ? `Refund Reference: ${data.refundReference}` : null,
    data.adminNote ? `Note from team: ${data.adminNote}` : null,
    '',
    'Items:',
    itemLinesText,
    '',
    `View your order & return status: ${orderUrl}`,
  ].filter(Boolean);

  const itemsHtml = data.items
    .map(
      i =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #E5D6C4;color:#25221F;font-size:14px;">${escapeHtml(i.productName)} <span style="color:#887D70;font-size:12px;">(${escapeHtml(i.sku)})</span></td><td style="padding:8px 0;border-bottom:1px solid #E5D6C4;text-align:right;color:#25221F;font-size:14px;font-weight:600;">Qty ${i.quantity}</td></tr>`,
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px 12px;background-color:#FAF6F1;font-family:Arial,Helvetica,sans-serif;color:#25221F;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#F4EFE6;border:1px solid #E5D6C4;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="padding:28px 28px 16px;background-color:#FAF6F1;border-bottom:1px solid #E5D6C4;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#8B5E3C;">${escapeHtml(data.storeName)}</p>
        <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;color:#25221F;">${escapeHtml(copy.heading)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#25221F;">Hi ${escapeHtml(data.customerName)},</p>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#554b47;">${escapeHtml(copy.message)}</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF6F1;border:1px solid #E5D6C4;border-radius:12px;padding:16px;margin-bottom:20px;">
          <tr><td style="padding:4px 0;font-size:13px;color:#887D70;">Return #</td><td style="padding:4px 0;font-size:13px;font-weight:700;text-align:right;color:#25221F;">${escapeHtml(data.returnNumber)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;color:#887D70;">Order #</td><td style="padding:4px 0;font-size:13px;font-weight:600;text-align:right;color:#25221F;">${escapeHtml(data.orderNumber)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;color:#887D70;">Status</td><td style="padding:4px 0;font-size:13px;font-weight:700;text-align:right;color:#8B5E3C;">${escapeHtml(copy.badge)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;color:#887D70;">Reason</td><td style="padding:4px 0;font-size:13px;text-align:right;color:#25221F;">${escapeHtml(data.reasonLabel)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;color:#887D70;">Resolution</td><td style="padding:4px 0;font-size:13px;text-align:right;color:#25221F;">${escapeHtml(data.resolutionLabel)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;color:#887D70;">Refund Amount</td><td style="padding:4px 0;font-size:14px;font-weight:700;text-align:right;color:#25221F;">${escapeHtml(formatInr(data.refundAmountPaise))}</td></tr>
          ${data.pickupDate ? `<tr><td style="padding:4px 0;font-size:13px;color:#887D70;">Pickup Date</td><td style="padding:4px 0;font-size:13px;font-weight:600;text-align:right;color:#25221F;">${escapeHtml(formatIstDate(data.pickupDate))}</td></tr>` : ''}
          ${data.refundReference ? `<tr><td style="padding:4px 0;font-size:13px;color:#887D70;">Refund Reference</td><td style="padding:4px 0;font-size:13px;font-weight:600;text-align:right;color:#25221F;">${escapeHtml(data.refundReference)}</td></tr>` : ''}
        </table>
        ${data.adminNote ? `<div style="margin:0 0 20px;padding:12px 14px;background-color:#FAF6F1;border-left:3px solid #8B5E3C;border-radius:6px;font-size:13px;color:#25221F;"><strong>Note from our team:</strong> ${escapeHtml(data.adminNote)}</div>` : ''}
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:24px;">
          ${itemsHtml}
        </table>
        <a href="${escapeHtml(orderUrl)}" style="display:inline-block;padding:12px 24px;background-color:#8B5E3C;color:#FFFFFF;text-decoration:none;border-radius:999px;font-size:14px;font-weight:600;">View Return Status</a>
      </td>
    </tr>
    <tr>
      <td style="${EMAIL_FOOTER_STYLE}">
        ${escapeHtml(data.storeName)}${data.supportEmail ? ` · ${escapeHtml(data.supportEmail)}` : ''}${data.supportPhone ? ` · ${escapeHtml(data.supportPhone)}` : ''}
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text: textParts.join('\n'), html };
}
