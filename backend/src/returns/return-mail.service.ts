import { Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { authConfig } from '../auth/config';
import { PrismaService } from '../prisma.service';
import type { ReturnReason, ReturnResolution, ReturnStatus } from '../../generated/prisma/client';
import { returnStatusEmail } from './return-email-templates';

const reasonLabels: Record<ReturnReason, string> = {
  DAMAGED_IN_TRANSIT: 'Damaged in transit',
  DEFECTIVE: 'Defective',
  WRONG_ITEM: 'Wrong item received',
  SIZE_OR_COLOR_MISMATCH: 'Size / color mismatch',
  NOT_AS_EXPECTED: 'Not as expected',
  OTHER: 'Other',
};

const resolutionLabels: Record<ReturnResolution, string> = {
  REFUND: 'Refund',
  REPLACEMENT: 'Replacement',
};

@Injectable()
export class ReturnMailService {
  private readonly logger = new Logger(ReturnMailService.name);

  constructor(private readonly db: PrismaService) {}

  async sendReturnStatusEmail(returnId: string): Promise<void> {
    try {
      const row = await this.db.returnRequest.findUnique({
        where: { id: returnId },
        include: {
          order: { select: { id: true, orderNumber: true, email: true, customer: { select: { name: true } } } },
          user: { select: { name: true, email: true } },
          items: { include: { orderLine: { select: { productName: true, sku: true } } } },
        },
      });
      if (!row || row.status === 'CANCELLED') return;

      const config = authConfig();
      if (!config.smtpHost || !config.smtpPort || !config.mailFrom || Boolean(config.smtpUser) !== Boolean(config.smtpPassword)) {
        this.logger.warn(`SMTP not configured. Skipping return status (${row.status}) email for ${row.returnNumber}.`);
        return;
      }

      const settings = await this.db.storeSettings.findUnique({
        where: { id: 'store' },
        select: { storeName: true, supportEmail: true, supportPhone: true },
      });

      const to = row.user.email || row.order.email;
      const content = returnStatusEmail({
        storeName: settings?.storeName?.trim() || config.storeName,
        supportEmail: settings?.supportEmail?.trim() || null,
        supportPhone: settings?.supportPhone?.trim() || null,
        frontendUrl: config.frontend,
        customerName: row.user.name || row.order.customer?.name || 'Customer',
        returnNumber: row.returnNumber,
        orderNumber: row.order.orderNumber,
        orderId: row.order.id,
        status: row.status as ReturnStatus,
        reasonLabel: reasonLabels[row.reason],
        resolutionLabel: resolutionLabels[row.preferredResolution],
        refundAmountPaise: row.refundAmountPaise,
        items: row.items.map(i => ({
          productName: i.orderLine.productName,
          sku: i.orderLine.sku,
          quantity: i.quantity,
        })),
        adminNote: row.adminNote,
        pickupDate: row.pickupDate,
        refundReference: row.refundReference,
      });

      const transport = nodemailer.createTransport({
        host: config.smtpHost,
        port: config.smtpPort,
        secure: config.smtpSecure,
        requireTLS: !config.smtpSecure,
        auth: config.smtpUser ? { user: config.smtpUser, pass: config.smtpPassword } : undefined,
        connectionTimeout: 3000,
        greetingTimeout: 3000,
        socketTimeout: 5000,
      });

      try {
        await transport.sendMail({
          from: { name: settings?.storeName?.trim() || config.storeName, address: config.mailFrom },
          to,
          subject: content.subject,
          text: content.text,
          html: content.html,
          disableFileAccess: true,
          disableUrlAccess: true,
        });
        this.logger.log(`Sent return status (${row.status}) email to ${to} for ${row.returnNumber}.`);
      } finally {
        transport.close();
      }
    } catch (err) {
      this.logger.warn(`Failed to send return email for ${returnId}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}
