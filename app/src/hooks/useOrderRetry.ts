import { useRef, useState } from 'react';
import { env } from '../config/env';
import type { RazorpayEvent } from '../components/RazorpayCheckoutModal';
import { orderApi } from '../services/orderApi';
import { settleRazorpayEvent, type PaymentOutcome } from '../services/paymentFlow';
import { useCart } from '../state/CartContext';
import type { PaymentLaunch } from '../types';

export function useOrderRetry(onSettled: (result: PaymentOutcome) => void | Promise<void>) {
  const cart = useCart();
  const [launch, setLaunch] = useState<PaymentLaunch | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const locked = useRef(false);
  const retry = async (orderId: string) => {
    if (locked.current || launch) return;
    locked.current = true; setBusyId(orderId); setError('');
    try {
      if (!env.razorpayCheckoutScriptUrl.startsWith('https://'))
        throw new Error('Online payment is unavailable because its checkout script is not configured.');
      setLaunch(await orderApi.retryPayment(orderId));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Payment could not be retried.'); }
    finally { locked.current = false; setBusyId(null); }
  };
  const onEvent = async (event: RazorpayEvent) => {
    if (!launch || locked.current) return;
    locked.current = true;
    const current = launch;
    setLaunch(null); setBusyId(current.orderId);
    try {
      const result = await settleRazorpayEvent(current, event);
      if (result.status === 'success') await cart.refresh();
      await onSettled(result);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not refresh the payment result.'); }
    finally { locked.current = false; setBusyId(null); }
  };
  return { launch, busyId, error, retry, onEvent, clearError: () => setError('') };
}
