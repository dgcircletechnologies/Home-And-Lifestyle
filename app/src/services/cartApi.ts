import AsyncStorage from '@react-native-async-storage/async-storage'; import {apiClient} from './apiClient';
const KEY='guest-cart-v1'; export type GuestLine={variantId:string;quantity:number};
export const guestCart={read:async():Promise<GuestLine[]>=>JSON.parse(await AsyncStorage.getItem(KEY)??'[]'),write:(items:GuestLine[])=>AsyncStorage.setItem(KEY,JSON.stringify(items)),clear:()=>AsyncStorage.removeItem(KEY)};
export const cartApi={get:()=>apiClient('cart'),merge:(items:GuestLine[])=>apiClient('cart/merge',{method:'POST',body:{items}}),preview:(items:GuestLine[])=>apiClient('cart/preview',{method:'POST',body:{items},auth:false})};
