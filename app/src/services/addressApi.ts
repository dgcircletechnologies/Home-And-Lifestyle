import { apiClient } from './apiClient';
import type { Address, AddressInput } from '../types';

export const addressApi = {
  list: () => apiClient<Address[]>('addresses'),
  create: (body: AddressInput) => apiClient<Address>('addresses', { method: 'POST', body }),
  update: (id: string, body: Partial<AddressInput>) => apiClient<Address>(`addresses/${encodeURIComponent(id)}`, { method: 'PATCH', body }),
  remove: (id: string) => apiClient<{ deleted: boolean; id: string }>(`addresses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getAddresses: () => addressApi.list(),
  createAddress: (body: AddressInput) => addressApi.create(body),
  updateAddress: (id: string, body: Partial<AddressInput>) => addressApi.update(id, body),
  deleteAddress: (id: string) => addressApi.remove(id),
};
