import { CATEGORIES_URL, STORE_URL } from '../constants';
import { apiSlice } from './apiSlice';

export const storeApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStoreConfig: builder.query({
      query: () => `${STORE_URL}/config`,
      providesTags: ['StoreConfig', 'Category'],
      keepUnusedDataFor: 60,
    }),
    subscribeNewsletter: builder.mutation({
      query: (data) => ({
        url: `${STORE_URL}/newsletter`,
        method: 'POST',
        body: data,
      }),
    }),
    getCategories: builder.query({
      query: ({ includeInactive = false } = {}) => ({
        url: CATEGORIES_URL,
        params: includeInactive ? { includeInactive: 'true' } : {},
      }),
      providesTags: ['Category'],
    }),
    createCategory: builder.mutation({
      query: (data) => ({
        url: CATEGORIES_URL,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Category', 'StoreConfig'],
    }),
    updateCategory: builder.mutation({
      query: ({ categoryId, ...data }) => ({
        url: `${CATEGORIES_URL}/${categoryId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Category', 'StoreConfig', 'Products'],
    }),
    deleteCategory: builder.mutation({
      query: (categoryId) => ({
        url: `${CATEGORIES_URL}/${categoryId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Category', 'StoreConfig'],
    }),
  }),
});

export const {
  useGetStoreConfigQuery,
  useSubscribeNewsletterMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = storeApiSlice;
