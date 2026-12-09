import React, { useMemo, useRef } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'phosphor-react-native';
import WebView, { type WebViewMessageEvent } from 'react-native-webview';
import { env } from '../config/env';
import { theme } from '../config/theme';
import type { PaymentLaunch } from '../types';
import { AppText } from './AppText';

export type RazorpayEvent =
  | { type: 'SUCCESS'; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
  | { type: 'FAILED'; code: string; description: string; reason?: string }
  | { type: 'DISMISSED' };
export type RazorpayCheckoutModalProps = { launch: PaymentLaunch | null; onEvent: (event: RazorpayEvent) => void };

function checkoutHtml(launch: PaymentLaunch, scriptUrl: string) {
  const settings = JSON.stringify({ key: env.razorpayKeyId || launch.keyId,
    amount: launch.amount, currency: launch.currency, order_id: launch.razorpayOrderId,
    name: 'Home & Lifestyle', description: `Order ${launch.orderNumber}`,
    prefill: launch.prefill, theme: { color: theme.colors.ink } }).replace(/</g, '\\u003c');
  const source = JSON.stringify(scriptUrl).replace(/</g, '\\u003c');
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1" /></head>
<body style="margin:0;background:${theme.colors.background};color:${theme.colors.ink};font-family:sans-serif;text-align:center;padding:36px 16px">
<p>Opening secure payment…</p><script>
(function(){
 var done=false;
 function send(value){if(done)return;done=true;window.ReactNativeWebView.postMessage(JSON.stringify(value));}
 var script=document.createElement('script');script.src=${source};script.async=true;
 script.onerror=function(){send({type:'FAILED',code:'CHECKOUT_LOAD_FAILED',description:'Payment window could not be loaded.'});};
 script.onload=function(){
   if(!window.Razorpay){send({type:'FAILED',code:'CHECKOUT_LOAD_FAILED',description:'Payment window could not be loaded.'});return;}
   try {
     var config=${settings};
     config.handler=function(result){send({type:'SUCCESS',razorpay_order_id:result.razorpay_order_id,razorpay_payment_id:result.razorpay_payment_id,razorpay_signature:result.razorpay_signature});};
     config.modal={ondismiss:function(){send({type:'DISMISSED'});}};
     var checkout=new window.Razorpay(config);
     checkout.on('payment.failed',function(result){var error=result.error||{};send({type:'FAILED',code:error.code||'PAYMENT_FAILED',description:error.description||'Payment failed.',reason:error.reason});});
     checkout.open();
   } catch(error){send({type:'FAILED',code:'CHECKOUT_OPEN_FAILED',description:'Payment window could not be opened.'});}
 };
 document.head.appendChild(script);
})();</script></body></html>`;
}

export function RazorpayCheckoutModal({ launch, onEvent }: RazorpayCheckoutModalProps) {
  const delivered = useRef(false);
  const orderId = launch?.razorpayOrderId;
  const html = useMemo(() => launch && env.razorpayCheckoutScriptUrl
    ? checkoutHtml(launch, env.razorpayCheckoutScriptUrl) : '', [launch]);
  React.useEffect(() => { delivered.current = false; }, [orderId]);
  const deliver = (event: RazorpayEvent) => {
    if (delivered.current) return;
    delivered.current = true;
    onEvent(event);
  };
  const message = (event: WebViewMessageEvent) => {
    if (!launch) return;
    try {
      const payload: unknown = JSON.parse(event.nativeEvent.data);
      if (!payload || typeof payload !== 'object') return;
      const value = payload as Record<string, unknown>;
      if (value.type === 'SUCCESS' && value.razorpay_order_id === launch.razorpayOrderId
        && typeof value.razorpay_payment_id === 'string' && typeof value.razorpay_signature === 'string'
        && /^[a-f0-9]{64}$/i.test(value.razorpay_signature))
        deliver(value as RazorpayEvent);
      else if (value.type === 'DISMISSED') deliver({ type: 'DISMISSED' });
      else if (value.type === 'FAILED') deliver({ type: 'FAILED',
        code: String(value.code ?? 'PAYMENT_FAILED').slice(0, 100),
        description: String(value.description ?? 'Payment failed.').slice(0, 500),
        reason: typeof value.reason === 'string' ? value.reason.slice(0, 500) : undefined });
    } catch { /* Ignore messages not sent by the checkout wrapper. */ }
  };
  return <Modal visible={!!launch} animationType="slide" onRequestClose={() => deliver({ type: 'DISMISSED' })}>
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, minHeight: 54, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
        <AppText variant="cardTitle">Secure Payment</AppText>
        <Pressable accessibilityRole="button" accessibilityLabel="Close payment"
          onPress={() => deliver({ type: 'DISMISSED' })} style={{ padding: 9 }}>
          <X color={theme.colors.ink} size={20} weight="regular" />
        </Pressable>
      </View>
      {launch && html ? <WebView key={launch.razorpayOrderId} source={{ html, baseUrl: env.webBaseUrl || undefined }}
        style={{ flex: 1, backgroundColor: theme.colors.background }} javaScriptEnabled domStorageEnabled
        originWhitelist={['*']} thirdPartyCookiesEnabled sharedCookiesEnabled
        onMessage={message} onError={() => deliver({ type: 'FAILED', code: 'CHECKOUT_LOAD_FAILED',
          description: 'Payment window could not be loaded.' })} /> : null}
    </SafeAreaView>
  </Modal>;
}
