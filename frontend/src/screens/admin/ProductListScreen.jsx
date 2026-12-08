import { Link } from 'react-router-dom';
import { Plus, Edit, Archive, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/AdminLayout';
import Meta from '../../components/Meta';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import ProductImage from '../../components/ProductImage';
import { resolveProductCardImages } from '../../config/imageConfig';
import { formatINR } from '../../utils/currency';
import {
  useGetProductsQuery,
  useDeleteProductMutation,
} from '../../slices/productsApiSlice';

const ProductListScreen = () => {
  const { data, isLoading, error, refetch } = useGetProductsQuery({
    includeInactive: true,
  });
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation();

  const handleArchiveOrDelete = async (productId, archive) => {
    try {
      await deleteProduct({ productId, archive }).unwrap();
      toast.success(archive ? 'Product archived' : 'Product deleted');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Operation failed');
    }
  };

  const products = data?.products || [];

  return (
    <AdminLayout
      title='Products'
      subtitle='Manage catalog items, INR pricing, and active status.'
      actions={
        <Link
          to='/admin/product/create'
          className='inline-flex items-center gap-2 bg-[#171717] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]'
        >
          <Plus className='h-4 w-4' />
          Create Product
        </Link>
      }
    >
      <Meta title='Admin Products | SWAGGIN' />

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>
          {error?.data?.message || 'Error loading products'}
        </Message>
      ) : (
        <div className='border border-[#E5E5E5] bg-white overflow-x-auto'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-[#E5E5E5] bg-[#F0EEE9] text-xs uppercase tracking-wider text-[#737373]'>
              <tr>
                <th className='px-4 py-3'>Product</th>
                <th className='px-4 py-3'>Category</th>
                <th className='px-4 py-3'>Type</th>
                <th className='px-4 py-3'>Price</th>
                <th className='px-4 py-3'>Stock</th>
                <th className='px-4 py-3'>Status</th>
                <th className='px-4 py-3 text-right'>Actions</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#E5E5E5]'>
              {products.map((product) => {
                const totalStock = (product.variants || [])
                  .filter((v) => v.isActive)
                  .reduce((sum, v) => sum + v.stock, 0);
                return (
                  <tr key={product._id}>
                    <td className='px-4 py-3.5'>
                      <div className='flex items-center gap-3'>
                        <div className='h-14 w-10 shrink-0 overflow-hidden border border-[#E5E5E5] bg-[#F0EEE9]'>
                          <ProductImage
                            image={resolveProductCardImages(product).primary}
                            compact
                            fallbackLabel='TEE'
                          />
                        </div>
                        <div>
                          <p className='font-semibold text-[#171717]'>
                            {product.name}
                          </p>
                          <p className='text-xs text-[#737373]'>
                            /{product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className='px-4 py-3.5 text-xs text-[#737373]'>
                      {product.category?.name || '—'}
                    </td>
                    <td className='px-4 py-3.5 text-xs uppercase'>
                      {product.productType}
                    </td>
                    <td className='px-4 py-3.5 font-medium'>
                      {formatINR(product.sellingPricePaise)}
                    </td>
                    <td className='px-4 py-3.5 text-xs'>{totalStock} units</td>
                    <td className='px-4 py-3.5'>
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold uppercase ${
                          product.isActive
                            ? 'bg-[#15803D]/10 text-[#15803D]'
                            : 'bg-[#F0EEE9] text-[#737373]'
                        }`}
                      >
                        {product.isActive ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td className='px-4 py-3.5 text-right'>
                      <div className='inline-flex items-center gap-3'>
                        <Link
                          to={`/admin/product/${product._id}/edit`}
                          className='text-[#171717] hover:opacity-70'
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit className='h-4 w-4' />
                        </Link>
                        {product.isActive && (
                          <button
                            type='button'
                            disabled={deleting}
                            onClick={() =>
                              handleArchiveOrDelete(product._id, true)
                            }
                            aria-label={`Archive ${product.name}`}
                            className='text-[#737373] hover:text-[#171717]'
                          >
                            <Archive className='h-4 w-4' />
                          </button>
                        )}
                        <button
                          type='button'
                          disabled={deleting}
                          onClick={() =>
                            handleArchiveOrDelete(product._id, false)
                          }
                          aria-label={`Delete ${product.name}`}
                          className='text-[#DC2626] hover:opacity-75'
                        >
                          <Trash2 className='h-4 w-4' />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default ProductListScreen;
