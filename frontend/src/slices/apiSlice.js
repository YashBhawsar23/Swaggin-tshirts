import { fetchBaseQuery, createApi } from '@reduxjs/toolkit/query/react';
import { BASE_URL } from '../constants';
import { logout } from './authSlice';

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  credentials: 'include',
});

async function baseQueryWithAuth(args, api, extra) {
  const result = await baseQuery(args, api, extra);
  if (result.error && result.error.status === 401) {
    // Only clear local auth when an authenticated endpoint rejects expired/invalid session
    const url = typeof args === 'string' ? args : args?.url || '';
    if (!url.includes('/api/users/auth')) {
      api.dispatch(logout());
    }
  }
  return result;
}

export const apiSlice = createApi({
  baseQuery: baseQueryWithAuth,
  tagTypes: [
    'Product',
    'Products',
    'Category',
    'Order',
    'Orders',
    'User',
    'Wishlist',
    'StoreConfig',
    'AdminMetrics',
  ],
  endpoints: () => ({}),
});
