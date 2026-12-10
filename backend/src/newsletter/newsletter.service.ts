import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { authConfig } from '../auth/config';
import { PrismaService } from '../prisma.service';
import type { SubscribeNewsletterInput } from './newsletter.contracts';
import {
  newsletterBlogEmail,
  newsletterWelcomeEmail,
  type WelcomeCouponInfo,
} from './newsletter-email-templates';

@Injectable()
export class NewsletterService {
  private readonly logger = new Logger(NewsletterService.name);

  constructor(private readonly prisma: PrismaService) {}

  async subscribe(input: SubscribeNewsletterInput) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.newsletterSubscriber.findUnique({
      where: { email },
      select: { id: true, email: true, isSubscribed: true, unsubscribeToken: true },
    });

    if (existing) {
      if (!existing.isSubscribed) {
        const updated = await this.prisma.newsletterSubscriber.update({
          where: { id: existing.id },
          data: {
            isSubscribed: true,
            source: input.source,
            subscribedAt: new Date(),
            unsubscribedAt: null,
            unsubscribeToken: existing.unsubscribeToken || randomUUID(),
          },
          select: { email: true, unsubscribeToken: true },
        });
        void this.sendNewsletterWelcomeEmail(updated).catch((err) => {
          this.logger.warn(`Welcome email failed for ${updated.email}: ${err instanceof Error ? err.message : String(err)}`);
        });
        return {
          subscribed: true,
          alreadySubscribed: false,
          message: "Welcome! You're on the list.",
        };
      }
      return {
        subscribed: true,
        alreadySubscribed: true,
        message: "You're already on our list!",
      };
    }

    try {
      const created = await this.prisma.newsletterSubscriber.create({
        data: {
          email,
          source: input.source,
          isSubscribed: true,
          unsubscribeToken: randomUUID(),
          subscribedAt: new Date(),
        },
        select: { email: true, unsubscribeToken: true },
      });
      void this.sendNewsletterWelcomeEmail(created).catch((err) => {
        this.logger.warn(`Welcome email failed for ${created.email}: ${err instanceof Error ? err.message : String(err)}`);
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code?: string }).code === 'P2002'
      ) {
        return {
          subscribed: true,
          alreadySubscribed: true,
          message: "You're already on our list!",
        };
      }
      throw error;
    }

    return {
      subscribed: true,
      alreadySubscribed: false,
      message: "Welcome! You're on the list.",
    };
  }

  async unsubscribe(token: string) {
    const subscriber = await this.prisma.newsletterSubscriber.findUnique({
      where: { unsubscribeToken: token },
      select: { id: true, email: true, isSubscribed: true },
    });

    if (!subscriber) {
      throw new NotFoundException({
        code: 'UNSUBSCRIBE_TOKEN_INVALID',
        message: 'Invalid or expired unsubscribe link.',
      });
    }

    if (subscriber.isSubscribed) {
      await this.prisma.newsletterSubscriber.update({
        where: { id: subscriber.id },
        data: {
          isSubscribed: false,
          unsubscribedAt: new Date(),
        },
      });
    }

    return {
      unsubscribed: true,
      email: subscriber.email,
    };
  }

  async countActiveSubscribers(): Promise<number> {
    try {
      return await this.prisma.newsletterSubscriber.count({
        where: { isSubscribed: true },
      });
    } catch (error) {
      this.logger.error(`Failed to count active newsletter subscribers: ${error instanceof Error ? error.message : String(error)}`);
      return 0;
    }
  }

  async getActiveSubscribers(): Promise<Array<{ id: string; email: string; unsubscribeToken: string }>> {
    try {
      return await this.prisma.newsletterSubscriber.findMany({
        where: { isSubscribed: true },
        select: { id: true, email: true, unsubscribeToken: true },
      });
    } catch (error) {
      this.logger.error(`Failed to fetch active newsletter subscribers: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  async listAdmin() {
    const items = await this.prisma.newsletterSubscriber.findMany({
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true,
        email: true,
        source: true,
        isSubscribed: true,
        subscribedAt: true,
        unsubscribedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    const active = items.filter((item) => item.isSubscribed).length;
    const total = items.length;
    return {
      items,
      stats: {
        total,
        active,
        unsubscribed: total - active,
      },
    };
  }

  private async getMailContext() {
    let config: ReturnType<typeof authConfig>;
    try {
      config = authConfig();
    } catch (err) {
      this.logger.warn(`Auth/Mail config invalid: ${err instanceof Error ? err.message : String(err)}.`);
      return null;
    }

    const hasSmtp = Boolean(
      config.smtpHost &&
        config.smtpPort &&
        config.mailFrom &&
        Boolean(config.smtpUser) === Boolean(config.smtpPassword),
    );
    if (!hasSmtp) {
      this.logger.warn('SMTP configuration is incomplete. Skipping newsletter email delivery.');
      return null;
    }

    const storeSettings = await this.prisma.storeSettings
      .findUnique({
        where: { id: 'store' },
        select: { storeName: true, supportEmail: true, supportPhone: true },
      })
      .catch(() => null);

    const storeName = storeSettings?.storeName || config.storeName || 'Home & Lifestyle';
    const transport = nodemailer.createTransport({
      host: config.smtpHost,
      port: config.smtpPort,
      secure: config.smtpSecure,
      requireTLS: !config.smtpSecure,
      auth: config.smtpUser ? { user: config.smtpUser, pass: config.smtpPassword } : undefined,
      connectionTimeout: 4000,
      greetingTimeout: 4000,
      socketTimeout: 6000,
      logger: false,
      debug: false,
    });

    return {
      config,
      transport,
      storeName,
      supportEmail: storeSettings?.supportEmail ?? undefined,
      supportPhone: storeSettings?.supportPhone ?? undefined,
      frontendUrl: config.frontend,
    };
  }

  async sendNewsletterWelcomeEmail(subscriber: { email: string; unsubscribeToken: string }): Promise<boolean> {
    const ctx = await this.getMailContext();
    if (!ctx) return false;

    const now = new Date();
    let welcomeCoupon: WelcomeCouponInfo | null = null;
    try {
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: 'WELCOME10' },
        select: {
          code: true,
          enabled: true,
          lifecycle: true,
          kind: true,
          amountPaise: true,
          percentBasisPoints: true,
          minimumCartPaise: true,
          startsAt: true,
          expiresAt: true,
        },
      });
      if (
        coupon &&
        coupon.enabled &&
        coupon.lifecycle === 'PUBLISHED' &&
        (!coupon.startsAt || coupon.startsAt <= now) &&
        (!coupon.expiresAt || coupon.expiresAt > now)
      ) {
        welcomeCoupon = {
          code: coupon.code,
          kind: coupon.kind,
          amountPaise: coupon.amountPaise,
          percentBasisPoints: coupon.percentBasisPoints,
          minimumCartPaise: coupon.minimumCartPaise,
          expiresAt: coupon.expiresAt,
        };
      }
    } catch {
      welcomeCoupon = null;
    }

    const emailData = newsletterWelcomeEmail({
      storeName: ctx.storeName,
      supportEmail: ctx.supportEmail,
      supportPhone: ctx.supportPhone,
      frontendUrl: ctx.frontendUrl,
      unsubscribeToken: subscriber.unsubscribeToken,
      coupon: welcomeCoupon,
    });

    try {
      const res = await ctx.transport.sendMail({
        from: { name: ctx.storeName, address: ctx.config.mailFrom },
        to: subscriber.email,
        subject: emailData.subject,
        text: emailData.text,
        html: emailData.html,
        disableFileAccess: true,
        disableUrlAccess: true,
      });
      return Boolean(res.accepted && res.accepted.length > 0);
    } catch (err) {
      this.logger.warn(`Failed sending welcome email to ${subscriber.email}: ${err instanceof Error ? err.message : String(err)}`);
      return false;
    } finally {
      ctx.transport.close();
    }
  }

  async sendNewBlogToSubscribers(
    blogId: string,
    force = false,
  ): Promise<{ targetedCount: number; sentCount: number; failedCount: number }> {
    const blog = await this.prisma.blogPost.findUnique({
      where: { id: blogId },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImageUrl: true,
        category: true,
        status: true,
        publishedAt: true,
        readTimeMinutes: true,
        newsletterNotifiedAt: true,
      },
    });

    if (!blog) {
      throw new NotFoundException({ code: 'BLOG_NOT_FOUND', message: 'Blog post not found.' });
    }
    if (blog.status !== 'PUBLISHED') {
      throw new BadRequestException({
        code: 'BLOG_NOT_PUBLISHED',
        message: 'Publish this blog post before notifying newsletter subscribers.',
      });
    }
    if (blog.newsletterNotifiedAt && !force) {
      throw new BadRequestException({
        code: 'BLOG_ALREADY_NOTIFIED',
        message: 'Newsletter subscribers have already been notified about this story.',
      });
    }

    const subscribers = await this.getActiveSubscribers();
    if (subscribers.length === 0) {
      return { targetedCount: 0, sentCount: 0, failedCount: 0 };
    }

    const ctx = await this.getMailContext();
    if (!ctx) {
      return { targetedCount: subscribers.length, sentCount: 0, failedCount: subscribers.length };
    }

    let sentCount = 0;
    let failedCount = 0;
    const batchSize = 10;

    try {
      for (let i = 0; i < subscribers.length; i += batchSize) {
        const batch = subscribers.slice(i, i + batchSize);
        const results = await Promise.allSettled(
          batch.map(async (subscriber) => {
            const emailData = newsletterBlogEmail({
              storeName: ctx.storeName,
              supportEmail: ctx.supportEmail,
              supportPhone: ctx.supportPhone,
              frontendUrl: ctx.frontendUrl,
              unsubscribeToken: subscriber.unsubscribeToken,
              blog: {
                title: blog.title,
                slug: blog.slug,
                excerpt: blog.excerpt,
                coverImageUrl: blog.coverImageUrl,
                category: blog.category,
                publishedAt: blog.publishedAt,
                readTimeMinutes: blog.readTimeMinutes,
              },
            });

            try {
              const res = await ctx.transport.sendMail({
                from: { name: ctx.storeName, address: ctx.config.mailFrom },
                to: subscriber.email,
                subject: emailData.subject,
                text: emailData.text,
                html: emailData.html,
                disableFileAccess: true,
                disableUrlAccess: true,
              });
              return Boolean(res.accepted && res.accepted.length > 0);
            } catch (err) {
              this.logger.warn(`Failed sending blog email to ${subscriber.email}: ${err instanceof Error ? err.message : String(err)}`);
              return false;
            }
          }),
        );

        for (const result of results) {
          if (result.status === 'fulfilled' && result.value) sentCount++;
          else failedCount++;
        }

        if (i + batchSize < subscribers.length) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }
    } finally {
      ctx.transport.close();
    }

    try {
      await this.prisma.blogPost.update({
        where: { id: blog.id },
        data: {
          newsletterNotifiedAt: new Date(),
          newsletterNotifiedCount: sentCount,
        },
      });
    } catch (err) {
      this.logger.warn(`Failed to update blog ${blog.id} notification metadata: ${err instanceof Error ? err.message : String(err)}`);
    }

    return { targetedCount: subscribers.length, sentCount, failedCount };
  }
}
