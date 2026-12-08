import { useState } from 'react';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/AdminLayout';
import Meta from '../../components/Meta';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import {
  useGetProductsQuery,
  useUpdateProductMutation,
} from '../../slices/productsApiSlice';

const InventoryScreen = () => {
  const { data, isLoading, error, refetch } = useGetProductsQuery({
    includeInactive: true,
  });
  const [updateProduct, { isLoading: saving }] = useUpdateProductMutation();
  const [filterLow, setFilterLow] = useState(false);
  const [draftStock, setDraftStock] = useState({});

  const products = data?.products || [];

  const handleSaveVariantStock = async (product, variant) => {
    const key = `${product._id}-${variant._id}`;
    const nextStock = Number(draftStock[key] ?? variant.stock);
    if (!Number.isInteger(nextStock) || nextStock < 0) {
      toast.error('Stock must be a non-negative integer');
      return;
    }

    const updatedVariants = product.variants.map((v) =>
      v._id === variant._id ? { ...v, stock: nextStock } : v
    );

    try {
      await updateProduct({
        productId: product._id,
        variants: updatedVariants,
      }).unwrap();
      toast.success(`Updated stock for ${variant.sku}`);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to update stock');
    }
  };

  const rows = [];
  for (const product of products) {
    for (const v of product.variants || []) {
      if (filterLow && v.stock > 5) continue;
      rows.push({ product, variant: v });
    }
  }

  return (
    <AdminLayout
      title='Variant Inventory'
      subtitle='Authoritative stock counts per product SKU, size, and colourway.'
      actions={
        <button
          type='button'
          onClick={() => setFilterLow((prev) => !prev)}
          className={`border px-4 py-2 text-xs font-semibold uppercase tracking-wider ${
            filterLow
              ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
              : 'border-[#E5E5E5] bg-white text-[#171717]'
          }`}
        >
          {filterLow ? 'Showing Low / Out of Stock' : 'Filter Low Stock (≤ 5)'}
        </button>
      }
    >
      <Meta title='Admin Inventory | SWAGGIN' />

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>
          {error?.data?.message || 'Error loading inventory'}
        </Message>
      ) : (
        <div className='border border-[#E5E5E5] bg-white overflow-x-auto'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-[#E5E5E5] bg-[#F0EEE9] text-xs uppercase tracking-wider text-[#737373]'>
              <tr>
                <th className='px-4 py-3'>Product</th>
                <th className='px-4 py-3'>SKU</th>
                <th className='px-4 py-3'>Variant</th>
                <th className='px-4 py-3'>Stock</th>
                <th className='px-4 py-3 text-right'>Update</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[#E5E5E5]'>
              {rows.map(({ product, variant }) => {
                const key = `${product._id}-${variant._id}`;
                const val = draftStock[key] ?? variant.stock;
                return (
                  <tr key={variant._id}>
                    <td className='px-4 py-3 font-medium text-[#171717]'>
                      {product.name}
                    </td>
                    <td className='px-4 py-3 font-mono text-xs text-[#737373]'>
                      {variant.sku}
                    </td>
                    <td className='px-4 py-3 text-xs'>
                      {variant.size} ({variant.sizeSystem})
                      {variant.colorName ? ` · ${variant.colorName}` : ''}
                    </td>
                    <td className='px-4 py-3'>
                      <input
                        type='number'
                        min={0}
                        value={val}
                        onChange={(e) =>
                          setDraftStock({ ...draftStock, [key]: e.target.value })
                        }
                        aria-label={`Stock for ${variant.sku}`}
                        className={`w-24 border px-2.5 py-1.5 text-sm ${
                          Number(val) === 0
                            ? 'border-[#DC2626] text-[#DC2626]'
                            : Number(val) <= 5
                              ? 'border-[#171717] bg-[#C6F432]/20'
                              : 'border-[#E5E5E5]'
                        }`}
                      />
                    </td>
                    <td className='px-4 py-3 text-right'>
                      <button
                        type='button'
                        disabled={saving}
                        onClick={() => handleSaveVariantStock(product, variant)}
                        className='bg-[#171717] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]'
                      >
                        Save
                      </button>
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

export default InventoryScreen;
