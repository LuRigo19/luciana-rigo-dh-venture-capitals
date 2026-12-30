// src/services/authApi.js
import { requestJson } from './api';

export function registerUser({ name, email, password }) {
  return requestJson('/api/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });
}

export function loginUser({ email, password }) {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function resetPassword({ email, newPassword }) {
  return requestJson('/api/auth/reset-password', {
    method: 'POST',
    body: { email, newPassword },
  });
}
