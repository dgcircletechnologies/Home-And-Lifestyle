const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
if (!apiBaseUrl) throw new Error('EXPO_PUBLIC_API_BASE_URL is required. Copy .env.example to .env and configure it.');
export const env = { apiBaseUrl: apiBaseUrl.replace(/\/$/, ''), webBaseUrl: process.env.EXPO_PUBLIC_WEB_BASE_URL ?? '', razorpayKeyId: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID ?? '', razorpayCheckoutScriptUrl: process.env.EXPO_PUBLIC_RAZORPAY_CHECKOUT_SCRIPT_URL?.trim() ?? '', appEnv: process.env.EXPO_PUBLIC_APP_ENV ?? 'development' } as const;
