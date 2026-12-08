import { apiSlice } from './apiSlice';
import { ORDERS_URL, PAYMENTS_URL } from '../constants';

export const ordersApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (order) => ({
        url: ORDERS_URL,
        method: 'POST',
        body: order,
      }),
      invalidatesTags: ['Orders', 'AdminMetrics', 'Products'],
    }),
    getOrderDetails: builder.query({
      query: (id) => ({
        url: `${ORDERS_URL}/${id}`,
      }),
      providesTags: (result, error, id) => [{ type: 'Order', id }],
      keepUnusedDataFor: 5,
    }),
    cancelOrder: builder.mutation({
      query: ({ orderId, reason }) => ({
        url: `${ORDERS_URL}/${orderId}/cancel`,
        method: 'PUT',
        body: { reason },
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Order', id: arg.orderId },
        'Orders',
        'AdminMetrics',
        'Products',
      ],
    }),
    requestOrderReturn: builder.mutation({
      query: ({ orderId, reason }) => ({
        url: `${ORDERS_URL}/${orderId}/return`,
        method: 'PUT',
        body: { reason },
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Order', id: arg.orderId },
        'Orders',
      ],
    }),
    updateOrderFulfilment: builder.mutation({
      query: ({ orderId, ...data }) => ({
        url: `${ORDERS_URL}/${orderId}/fulfilment`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Order', id: arg.orderId },
        'Orders',
        'AdminMetrics',
        'Products',
      ],
    }),
    getMyOrders: builder.query({
      query: () => ({
        url: `${ORDERS_URL}/mine`,
      }),
      providesTags: ['Orders'],
      keepUnusedDataFor: 5,
    }),
    getOrders: builder.query({
      query: ({ status, search } = {}) => ({
        url: ORDERS_URL,
        params: {
          ...(status ? { status } : {}),
          ...(search ? { search } : {}),
        },
      }),
      providesTags: ['Orders'],
      keepUnusedDataFor: 5,
    }),
    getAdminMetrics: builder.query({
      query: () => `${ORDERS_URL}/admin/metrics`,
      providesTags: ['AdminMetrics', 'Orders', 'Products'],
      keepUnusedDataFor: 10,
    }),
    getPaymentConfig: builder.query({
      query: () => `${PAYMENTS_URL}/config`,
      keepUnusedDataFor: 60,
    }),
    createRazorpayOrder: builder.mutation({
      query: (orderId) => ({
        url: `${PAYMENTS_URL}/razorpay/order`,
        method: 'POST',
        body: { orderId },
      }),
    }),
    verifyRazorpayPayment: builder.mutation({
      query: (data) => ({
        url: `${PAYMENTS_URL}/razorpay/verify`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Order', id: arg.orderId },
        'Orders',
        'AdminMetrics',
      ],
    }),
    recordRazorpayFailure: builder.mutation({
      query: (data) => ({
        url: `${PAYMENTS_URL}/razorpay/failure`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Order', id: arg.orderId },
      ],
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetOrderDetailsQuery,
  useCancelOrderMutation,
  useRequestOrderReturnMutation,
  useUpdateOrderFulfilmentMutation,
  useGetMyOrdersQuery,
  useGetOrdersQuery,
  useGetAdminMetricsQuery,
  useGetPaymentConfigQuery,
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
  useRecordRazorpayFailureMutation,
} = ordersApiSlice;
