import { useState } from 'react';
import { toast } from 'react-toastify';
import { Trash2, Plus } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Meta from '../../components/Meta';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '../../slices/storeApiSlice';

const CategoryListScreen = () => {
  const {
    data: categories,
    isLoading,
    error,
    refetch,
  } = useGetCategoriesQuery({ includeInactive: true });
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [productType, setProductType] = useState('apparel');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createCategory({
        name,
        ...(slug ? { slug } : {}),
        productType,
        description,
        isActive,
      }).unwrap();
      toast.success('Category created');
      setName('');
      setSlug('');
      setDescription('');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to create category');
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      await updateCategory({
        categoryId: cat._id,
        isActive: !cat.isActive,
      }).unwrap();
      toast.success(
        `${cat.name} ${!cat.isActive ? 'activated' : 'deactivated'}`
      );
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (catId) => {
    try {
      await deleteCategory(catId).unwrap();
      toast.success('Category deleted');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Cannot delete category');
    }
  };

  return (
    <AdminLayout
      title='Categories'
      subtitle='Manage storefront categories. Inactive categories remain hidden from customers until activated.'
    >
      <Meta title='Admin Categories | SWAGGIN' />

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-12'>
        <form
          onSubmit={handleCreate}
          className='lg:col-span-4 border border-[#E5E5E5] bg-white p-6 space-y-4 h-fit'
        >
          <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
            Create Category
          </h2>
          <div>
            <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
              Name
            </label>
            <input
              type='text'
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='e.g. Sneakers'
              className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
            />
          </div>
          <div>
            <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
              Slug (Optional)
            </label>
            <input
              type='text'
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder='sneakers'
              className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
            />
          </div>
          <div>
            <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
              Product Type
            </label>
            <select
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              className='mt-1 w-full border border-[#E5E5E5] bg-white px-3 py-2 text-sm'
            >
              <option value='apparel'>Apparel</option>
              <option value='footwear'>Footwear</option>
            </select>
          </div>
          <div>
            <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
            />
          </div>
          <label className='inline-flex items-center gap-2 text-xs text-[#171717] cursor-pointer'>
            <input
              type='checkbox'
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className='h-4 w-4 accent-[#171717]'
            />
            <span>Active on storefront immediately</span>
          </label>
          <button
            type='submit'
            disabled={creating}
            className='flex w-full items-center justify-center gap-2 bg-[#171717] py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]'
          >
            <Plus className='h-4 w-4' />
            {creating ? 'Creating...' : 'Create Category'}
          </button>
        </form>

        <div className='lg:col-span-8 border border-[#E5E5E5] bg-white p-6'>
          {isLoading ? (
            <Loader />
          ) : error ? (
            <Message variant='danger'>
              {error?.data?.message || 'Error loading categories'}
            </Message>
          ) : (
            <div className='overflow-x-auto'>
              <table className='w-full text-left text-sm'>
                <thead className='border-b border-[#E5E5E5] text-xs uppercase tracking-wider text-[#737373]'>
                  <tr>
                    <th className='py-3 pr-4'>Name</th>
                    <th className='py-3 pr-4'>Slug</th>
                    <th className='py-3 pr-4'>Type</th>
                    <th className='py-3 pr-4'>Status</th>
                    <th className='py-3 text-right'>Actions</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-[#E5E5E5]'>
                  {(categories || []).map((cat) => (
                    <tr key={cat._id}>
                      <td className='py-3.5 pr-4 font-semibold text-[#171717]'>
                        {cat.name}
                      </td>
                      <td className='py-3.5 pr-4 text-xs text-[#737373]'>
                        {cat.slug}
                      </td>
                      <td className='py-3.5 pr-4 text-xs uppercase'>
                        {cat.productType}
                      </td>
                      <td className='py-3.5 pr-4'>
                        <button
                          type='button'
                          onClick={() => handleToggleActive(cat)}
                          className={`px-2.5 py-1 text-xs font-semibold uppercase ${
                            cat.isActive
                              ? 'bg-[#15803D]/10 text-[#15803D]'
                              : 'bg-[#F0EEE9] text-[#737373]'
                          }`}
                        >
                          {cat.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className='py-3.5 text-right'>
                        <button
                          type='button'
                          onClick={() => handleDelete(cat._id)}
                          aria-label={`Delete ${cat.name}`}
                          className='text-[#DC2626] p-1'
                        >
                          <Trash2 className='h-4 w-4' />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default CategoryListScreen;
