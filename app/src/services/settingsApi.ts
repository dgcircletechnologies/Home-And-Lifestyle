import {apiClient} from './apiClient'; import type {StoreSettings} from '../types'; export const settingsApi={get:()=>apiClient<StoreSettings>('store/config',{auth:false})};
