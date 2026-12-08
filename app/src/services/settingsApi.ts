import { apiClient } from './apiClient';
import type { StoreSettings } from '../types';

export const settingsApi = {
  getPublicSettings: () => apiClient<StoreSettings>('store/config', { auth: false }),
  get: () => settingsApi.getPublicSettings(),
};
