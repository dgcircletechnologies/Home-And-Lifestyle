import {
  escapeHtml,
  formatInr,
  formatIstExpiry,
  toAbsoluteUrl,
} from '../promotions/promotion-email-templates';

export interface WelcomeCouponInfo {
  code: string;
  kind: 'FIXED' | 'PERCENTAGE';
  amountPaise?: number | null;
  percentBasisPoints?: number | null;
  minimumCartPaise?: number | null;
  expiresAt?: Date | null;
}

export interface NewsletterWelcomeEmailData {
  storeName: string;
  supportEmail?: string | null;
  supportPhone?: string | null;
  frontendUrl: string;
  unsubscribeToken: string;
  coupon?: WelcomeCouponInfo | null;
}

export interface NewsletterBlogEmailData {
  storeName: string;
  supportEmail?: string | null;
  supportPhone?: string | null;
  frontendUrl: string;
  unsubscribeToken: string;
  blog: {
    title: string;
    slug: string;
    excerpt: string;
    coverImageUrl?: string | null;
    category?: string | null;
    publishedAt?: Date | null;
    readTimeMinutes?: number | null;
  };
}

const emailHead = (subject: string) => `
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="x-apple-disable-message-reformatting">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${escapeHtml(subject)}</title>
  <style>
    body, table, td, p, a, li { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-collapse: collapse; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    @media only screen and (max-width: 620px) {
      .email-shell { width: 100% !important; max-width: 100% !important; }
      .email-pad { padding: 24px 20px !important; }
      .hero-title { font-size: 26px !important; line-height: 32px !important; }
    }
  </style>
</head>`;

function formatCouponDiscount(coupon: WelcomeCouponInfo): string {
  if (coupon.kind === 'FIXED') {
    return `${formatInr(coupon.amountPaise ?? 0)} OFF`;
  }
  const bps = coupon.percentBasisPoints ?? 0;
  const pct = bps / 100;
  return `${bps % 100 !== 0 ? pct.toFixed(2) : pct.toFixed(0)}% OFF`;
}

function buildUnsubscribeUrl(frontendUrl: string, token: string): string {
  const base = frontendUrl.replace(/\/+$/, '');
  return `${base}/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
}

function emailFooterHtml(params: {
  storeName: string;
  supportEmail?: string | null;
  supportPhone?: string | null;
  unsubscribeUrl: string;
}): string {
  return `
          <tr>
            <td style="padding: 24px 32px 30px; background-color: #FFF8EF; border-top: 1px solid #e7ddd1; text-align: center; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; line-height: 19px; color: #5C645E;">
              <p style="margin: 0 0 6px; font-weight: 700; color: #354B3D; font-size: 13px;">
                ${escapeHtml(params.storeName)}
              </p>
              ${params.supportEmail || params.supportPhone ? `
              <p style="margin: 0 0 10px;">
                Questions? Reach us at
                ${params.supportEmail ? `<a href="mailto:${escapeHtml(params.supportEmail)}" style="color: #354B3D; text-decoration: underline;">${escapeHtml(params.supportEmail)}</a>` : ''}
                ${params.supportEmail && params.supportPhone ? ' &middot; ' : ''}
                ${params.supportPhone ? `<span style="color: #354B3D; font-weight: 600;">${escapeHtml(params.supportPhone)}</span>` : ''}
              </p>` : ''}
              <p style="margin: 0; font-size: 11px; color: #5C645E;">
                You are receiving this note because you subscribed to ${escapeHtml(params.storeName)}.
                &nbsp;&middot;&nbsp;
                <a href="${escapeHtml(params.unsubscribeUrl)}" style="color: #354B3D; text-decoration: underline; font-weight: 600;">Unsubscribe</a>
              </p>
            </td>
          </tr>`;
}

export function newsletterWelcomeEmail(data: NewsletterWelcomeEmailData): {
  subject: string;
  text: string;
  html: string;
} {
  const storeName = data.storeName.trim() || 'Home & Lifestyle';
  const base = data.frontendUrl.replace(/\/+$/, '');
  const unsubscribeUrl = buildUnsubscribeUrl(data.frontendUrl, data.unsubscribeToken);
  const coupon = data.coupon ?? null;

  const subject = coupon
    ? `Welcome to ${storeName} — enjoy ${formatCouponDiscount(coupon)} with ${coupon.code}`
    : `Welcome to ${storeName} — The Studio Note`;

  const ctaUrl = coupon ? `${base}/shop` : `${base}/shop?collection=new-arrivals`;
  const ctaLabel = coupon ? 'Shop Now' : 'Shop New Arrivals';

  const couponTerms: string[] = [];
  if (coupon?.minimumCartPaise && coupon.minimumCartPaise > 0) {
    couponTerms.push(`Minimum order ${formatInr(coupon.minimumCartPaise)}`);
  }
  if (coupon?.expiresAt) {
    couponTerms.push(`Valid until ${formatIstExpiry(coupon.expiresAt)}`);
  }

  const textLines = [
    `Welcome to ${storeName}!`,
    '',
    'Thank you for joining The Studio Note. You will be the first to hear about new arrivals, seasonal edits, and quiet living stories.',
    '',
  ];
  if (coupon) {
    textLines.push(`Use code ${coupon.code} for ${formatCouponDiscount(coupon)} on your order.`);
    if (couponTerms.length) textLines.push(couponTerms.join(' · '));
    textLines.push('');
  }
  textLines.push(`${ctaLabel}: ${ctaUrl}`);
  textLines.push('');
  textLines.push(`Unsubscribe: ${unsubscribeUrl}`);

  const html = `<!DOCTYPE html>
<html lang="en">
${emailHead(subject)}
<body style="margin: 0; padding: 0; background-color: #FFF8EF; color: #1C1F1D;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #FFF8EF; padding: 28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" class="email-shell" style="width: 600px; max-width: 600px; background-color: #FFFFFF; border: 1px solid #e7ddd1; border-radius: 16px; overflow: hidden;">
          <tr>
            <td style="padding: 26px 32px 20px; background-color: #354B3D; text-align: center;">
              <p style="margin: 0 0 6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #E8DFA5;">
                THE STUDIO NOTE
              </p>
              <h1 style="margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: 26px; line-height: 32px; font-weight: 700; color: #FFF8EF;">
                ${escapeHtml(storeName)}
              </h1>
            </td>
          </tr>

          <tr>
            <td class="email-pad" style="padding: 34px 32px 28px; text-align: center; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
              <h2 class="hero-title" style="margin: 0 0 12px; font-family: Georgia, 'Times New Roman', serif; font-size: 30px; line-height: 36px; font-weight: 700; color: #354B3D;">
                Warmly welcomed to our corner.
              </h2>
              <p style="margin: 0 auto 24px; max-width: 460px; font-size: 15px; line-height: 24px; color: #1C1F1D;">
                Thank you for subscribing. Expect early access to new arrivals, thoughtful room edits, and quiet living stories crafted for everyday spaces.
              </p>

              ${coupon ? `
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 26px; background-color: #F4DCC5; border: 1px solid #e5c6a8; border-radius: 14px;">
                <tr>
                  <td style="padding: 22px 20px; text-align: center;">
                    <p style="margin: 0 0 6px; font-size: 11px; font-weight: 700; letter-spacing: 1.6px; text-transform: uppercase; color: #354B3D;">
                      YOUR WELCOME TREAT &middot; ${escapeHtml(formatCouponDiscount(coupon))}
                    </p>
                    <div style="display: inline-block; margin: 6px 0 8px; padding: 10px 22px; background-color: #E8DFA5; border: 1px dashed #354B3D; border-radius: 9999px; font-size: 20px; font-weight: 800; letter-spacing: 2px; color: #1C1F1D;">
                      ${escapeHtml(coupon.code)}
                    </div>
                    ${couponTerms.length ? `
                    <p style="margin: 6px 0 0; font-size: 12px; line-height: 18px; color: #354B3D;">
                      ${escapeHtml(couponTerms.join(' · '))}
                    </p>` : ''}
                  </td>
                </tr>
              </table>` : ''}

              <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin: 0 auto;">
                <tr>
                  <td align="center" style="background-color: #354B3D; border-radius: 9999px;">
                    <a href="${escapeHtml(ctaUrl)}" style="display: inline-block; padding: 14px 32px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #FFF8EF; text-decoration: none; border-radius: 9999px;">
                      ${escapeHtml(ctaLabel)} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${emailFooterHtml({
            storeName,
            supportEmail: data.supportEmail,
            supportPhone: data.supportPhone,
            unsubscribeUrl,
          })}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text: textLines.join('\n'), html };
}

export function newsletterBlogEmail(data: NewsletterBlogEmailData): {
  subject: string;
  text: string;
  html: string;
} {
  const storeName = data.storeName.trim() || 'Home & Lifestyle';
  const base = data.frontendUrl.replace(/\/+$/, '');
  const storyUrl = `${base}/blog/${encodeURIComponent(data.blog.slug)}`;
  const unsubscribeUrl = buildUnsubscribeUrl(data.frontendUrl, data.unsubscribeToken);
  const coverUrl = toAbsoluteUrl(data.blog.coverImageUrl, data.frontendUrl);

  const metaParts: string[] = [];
  if (data.blog.category) metaParts.push(data.blog.category);
  if (data.blog.publishedAt) {
    try {
      metaParts.push(
        data.blog.publishedAt.toLocaleDateString('en-IN', {
          timeZone: 'Asia/Kolkata',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      );
    } catch {
      // Ignore formatting fallback.
    }
  }
  if (data.blog.readTimeMinutes && data.blog.readTimeMinutes > 0) {
    metaParts.push(`${data.blog.readTimeMinutes} min read`);
  }

  const subject = `${data.blog.title} — ${storeName}`;

  const textLines = [
    storeName,
    ...(metaParts.length ? [metaParts.join(' · ')] : []),
    '',
    data.blog.title,
    '',
    data.blog.excerpt,
    '',
    `Read the Story: ${storyUrl}`,
    '',
    `Unsubscribe: ${unsubscribeUrl}`,
  ];

  const html = `<!DOCTYPE html>
<html lang="en">
${emailHead(subject)}
<body style="margin: 0; padding: 0; background-color: #FFF8EF; color: #1C1F1D;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #FFF8EF; padding: 28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" class="email-shell" style="width: 600px; max-width: 600px; background-color: #FFFFFF; border: 1px solid #e7ddd1; border-radius: 16px; overflow: hidden;">
          <tr>
            <td style="padding: 22px 32px 18px; background-color: #354B3D; text-align: center;">
              <p style="margin: 0 0 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #E8DFA5;">
                NEW JOURNAL STORY
              </p>
              <p style="margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: 700; color: #FFF8EF;">
                ${escapeHtml(storeName)}
              </p>
            </td>
          </tr>

          ${coverUrl ? `
          <tr>
            <td style="padding: 0; background-color: #F4DCC5;">
              <a href="${escapeHtml(storyUrl)}" style="display: block;">
                <img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(data.blog.title)}" width="600" style="display: block; width: 100%; max-width: 600px; height: auto; max-height: 320px; object-fit: cover;">
              </a>
            </td>
          </tr>` : ''}

          <tr>
            <td class="email-pad" style="padding: 30px 32px 32px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
              ${metaParts.length ? `
              <p style="margin: 0 0 10px; font-size: 11px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; color: #354B3D;">
                ${escapeHtml(metaParts.join(' · '))}
              </p>` : ''}
              <h1 class="hero-title" style="margin: 0 0 14px; font-family: Georgia, 'Times New Roman', serif; font-size: 28px; line-height: 34px; font-weight: 700; color: #354B3D;">
                ${escapeHtml(data.blog.title)}
              </h1>
              <p style="margin: 0 0 24px; font-size: 15px; line-height: 24px; color: #1C1F1D;">
                ${escapeHtml(data.blog.excerpt)}
              </p>

              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="background-color: #354B3D; border-radius: 9999px;">
                    <a href="${escapeHtml(storyUrl)}" style="display: inline-block; padding: 13px 28px; font-size: 14px; font-weight: 700; color: #FFF8EF; text-decoration: none; border-radius: 9999px;">
                      Read the Story &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${emailFooterHtml({
            storeName,
            supportEmail: data.supportEmail,
            supportPhone: data.supportPhone,
            unsubscribeUrl,
          })}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text: textLines.join('\n'), html };
}
