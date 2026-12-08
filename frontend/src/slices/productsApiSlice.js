import { PRODUCTS_URL, UPLOAD_URL } from '../constants';
import { apiSlice } from './apiSlice';

export const productsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: ({
        keyword,
        category,
        sort,
        pageNumber,
        includeInactive,
      } = {}) => ({
        url: PRODUCTS_URL,
        params: {
          ...(keyword ? { keyword } : {}),
          ...(category ? { category } : {}),
          ...(sort ? { sort } : {}),
          ...(pageNumber ? { pageNumber } : {}),
          ...(includeInactive ? { includeInactive: 'true' } : {}),
        },
      }),
      keepUnusedDataFor: 15,
      providesTags: ['Products'],
    }),
    getProductDetails: builder.query({
      query: (idOrSlug) => ({
        url: `${PRODUCTS_URL}/${idOrSlug}`,
      }),
      providesTags: (result, error, arg) => [{ type: 'Product', id: arg }],
      keepUnusedDataFor: 15,
    }),
    createProduct: builder.mutation({
      query: (data) => ({
        url: PRODUCTS_URL,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Products', 'AdminMetrics'],
    }),
    updateProduct: builder.mutation({
      query: ({ productId, ...data }) => ({
        url: `${PRODUCTS_URL}/${productId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, arg) => [
        'Products',
        'AdminMetrics',
        { type: 'Product', id: arg.productId },
        ...(result?.slug ? [{ type: 'Product', id: result.slug }] : []),
      ],
    }),
    uploadProductImage: builder.mutation({
      query: (formData) => ({
        url: UPLOAD_URL,
        method: 'POST',
        body: formData,
      }),
    }),
    uploadMultipleProductImages: builder.mutation({
      query: (formData) => ({
        url: `${UPLOAD_URL}/multiple`,
        method: 'POST',
        body: formData,
      }),
    }),
    deleteProduct: builder.mutation({
      query: ({ productId, archive = false }) => ({
        url: `${PRODUCTS_URL}/${productId}`,
        method: 'DELETE',
        params: archive ? { archive: 'true' } : {},
      }),
      invalidatesTags: ['Products', 'AdminMetrics'],
    }),
    createReview: builder.mutation({
      query: ({ productId, rating, comment }) => ({
        url: `${PRODUCTS_URL}/${productId}/reviews`,
        method: 'POST',
        body: { rating, comment },
      }),
      invalidatesTags: (result, error, arg) => [
        'Products',
        { type: 'Product', id: arg.productId },
      ],
    }),
    getTopProducts: builder.query({
      query: () => `${PRODUCTS_URL}/top`,
      providesTags: ['Products'],
      keepUnusedDataFor: 15,
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductDetailsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useUploadProductImageMutation,
  useUploadMultipleProductImagesMutation,
  useDeleteProductMutation,
  useCreateReviewMutation,
  useGetTopProductsQuery,
} = productsApiSlice;
