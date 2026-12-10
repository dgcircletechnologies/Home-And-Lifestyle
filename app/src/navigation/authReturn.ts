import { CommonActions, type NavigationProp } from '@react-navigation/native';
import type { StoreStackParams, StoreTabParams } from './index';

export type AuthReturnTo = { screen: string; params?: Record<string, unknown> };
type Route = { name: string; params?: object };
const tabs = new Set<keyof StoreTabParams>(['Home', 'Shop', 'Search', 'Cart', 'Account']);

function destination(target?: AuthReturnTo): Route | null {
  if (!target) return null;
  const params = target.params ?? {};
  if (tabs.has(target.screen as keyof StoreTabParams))
    return { name: 'Main', params: { screen: target.screen, params } };
  if (target.screen === 'Main' && typeof params.screen === 'string' && tabs.has(params.screen as keyof StoreTabParams))
    return { name: 'Main', params: { screen: params.screen, params: params.params } };
  if (target.screen === 'ProductDetail' && typeof params.slug === 'string' && params.slug)
    return { name: 'ProductDetail', params: { slug: params.slug } };
  if (target.screen === 'Checkout' && (params.mode === 'CART' || params.mode === 'DIRECT')) {
    if (params.mode === 'DIRECT' && (typeof params.variantId !== 'string' || !params.variantId)) return null;
    return { name: 'Checkout', params: { mode: params.mode,
      ...(params.mode === 'DIRECT' ? { variantId: params.variantId,
        quantity: Number.isInteger(params.quantity) && Number(params.quantity) > 0 ? params.quantity : 1 } : {}) } };
  }
  if ((target.screen === 'CategoryProducts' || target.screen === 'CollectionProducts')
    && typeof params.slug === 'string' && params.slug)
    return { name: target.screen, params: { slug: params.slug } };
  if (target.screen === 'OrderList' || target.screen === 'AddressList' || target.screen === 'ProfileEdit')
    return { name: target.screen };
  if (target.screen === 'OrderDetail' && typeof params.orderId === 'string' && params.orderId)
    return { name: 'OrderDetail', params: { orderId: params.orderId } };
  return null;
}

export function finishCustomerLogin(navigation: NavigationProp<StoreStackParams>,
  returnTo?: AuthReturnTo, role: 'CUSTOMER' | 'ADMIN' = 'CUSTOMER') {
  if (role !== 'CUSTOMER') {
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'AccessDenied' }] }));
    return;
  }
  const target = destination(returnTo) ?? { name: 'Main', params: { screen: 'Account' } };
  if (target.name === 'Main') {
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [target] }));
    return;
  }
  if (target.name === 'Checkout') {
    navigation.dispatch(CommonActions.reset({ index: 1, routes: [{ name: 'Main', params: { screen: 'Home' } }, target] }));
    return;
  }
  const tab = target.name === 'OrderList' || target.name === 'OrderDetail' || target.name === 'AddressList' || target.name === 'ProfileEdit'
    ? 'Account' : 'Home';
  navigation.dispatch(CommonActions.reset({
    index: 0,
    routes: [{ name: 'Main', params: { screen: tab, params: { screen: target.name, params: target.params } } }],
  }));
}
