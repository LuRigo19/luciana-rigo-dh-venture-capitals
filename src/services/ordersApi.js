import { requestJson } from './api';

export function fetchOrders({ email, signal } = {}) {
  const query = email ? `?email=${encodeURIComponent(email.trim().toLowerCase())}` : '';
  return requestJson(`/api/orders${query}`, { signal });
}
