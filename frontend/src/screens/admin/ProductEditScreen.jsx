import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/AdminLayout';
import Meta from '../../components/Meta';
import Loader from '../../components/Loader';
import { paiseToRupees, rupeesToPaise } from '../../utils/currency';
import {
  useGetProductDetailsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useUploadMultipleProductImagesMutation,
} from '../../slices/productsApiSlice';
import { useGetCategoriesQuery } from '../../slices/storeApiSlice';

const emptyVariant = {
  sku: '',
  size: 'M',
  sizeSystem: 'APPAREL',
  colorName: 'Jet Black',
  colorHex: '#181818',
  stock: 10,
  isActive: true,
};

const ProductEditScreen = () => {
  const { id: productId } = useParams();
  const isEdit = Boolean(productId);
  const navigate = useNavigate();

  const { data: product, isLoading } = useGetProductDetailsQuery(productId, {
    skip: !isEdit,
  });
  const { data: categories } = useGetCategoriesQuery({ includeInactive: true });
  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const [uploadMultiple, { isLoading: uploading }] =
    useUploadMultipleProductImagesMutation();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [brand, setBrand] = useState('Swaggin');
  const [category, setCategory] = useState('');
  const [productType, setProductType] = useState('apparel');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [sellingPriceRupees, setSellingPriceRupees] = useState('1499');
  const [mrpRupees, setMrpRupees] = useState('1999');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [images, setImages] = useState([
    {
      url: '/images/products/midnight-oversized-tee-front.svg',
      alt: '',
      isPrimary: true,
      sortOrder: 0,
    },
  ]);
  const [variants, setVariants] = useState([{ ...emptyVariant }]);
  const [attributes, setAttributes] = useState({
    fit: 'Oversized Boxy Fit',
    fabricComposition: '100% Combed Cotton',
    fabricGsm: 240,
    neckType: 'Crew Neck',
    sleeveType: 'Drop-Shoulder Half Sleeve',
    careInstructions: 'Machine wash cold inside out.',
    upperMaterial: '',
    soleMaterial: '',
    closureType: 'Lace-Up',
  });

  useEffect(() => {
    if (!isEdit && categories?.length > 0 && !category) {
      setCategory(categories[0]._id);
    }
  }, [categories, isEdit, category]);

  useEffect(() => {
    if (product && isEdit) {
      setName(product.name || '');
      setSlug(product.slug || '');
      setBrand(product.brand || 'Swaggin');
      setCategory(product.category?._id || product.category || '');
      setProductType(product.productType || 'apparel');
      setShortDescription(product.shortDescription || '');
      setDescription(product.description || '');
      setSellingPriceRupees(String(paiseToRupees(product.sellingPricePaise)));
      setMrpRupees(
        product.mrpPaise ? String(paiseToRupees(product.mrpPaise)) : ''
      );
      setIsFeatured(Boolean(product.isFeatured));
      setIsActive(Boolean(product.isActive));
      setSeoTitle(product.seoTitle || '');
      setSeoDescription(product.seoDescription || '');
      setImages(product.images?.length ? product.images : []);
      setVariants(
        product.variants?.length ? product.variants : [{ ...emptyVariant }]
      );
      setAttributes({ ...(product.attributes || {}) });
    }
  }, [product, isEdit]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));

    try {
      const res = await uploadMultiple(formData).unwrap();
      const added = (res.images || []).map((img, i) => ({
        url: img.url,
        alt: `${name || 'Swaggin'} image`,
        isPrimary: images.length === 0 && i === 0,
        sortOrder: images.length + i,
      }));
      setImages((prev) => [...prev, ...added]);
      toast.success('Images uploaded');
    } catch (err) {
      toast.error(err?.data?.message || 'Image upload failed');
    }
  };

  const moveImage = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= images.length) return;
    const copy = [...images];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setImages(copy.map((img, i) => ({ ...img, sortOrder: i })));
  };

  const setPrimaryImage = (idx) => {
    setImages(
      images.map((img, i) => ({
        ...img,
        isPrimary: i === idx,
      }))
    );
  };

  const handleVariantChange = (idx, field, value) => {
    setVariants(
      variants.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name,
      ...(slug ? { slug } : {}),
      brand,
      category,
      productType,
      shortDescription,
      description,
      sellingPricePaise: rupeesToPaise(sellingPriceRupees),
      mrpPaise: mrpRupees ? rupeesToPaise(mrpRupees) : null,
      isFeatured,
      isActive,
      seoTitle,
      seoDescription,
      images: images.map((img, idx) => ({
        url: img.url,
        alt: img.alt || name,
        isPrimary: Boolean(img.isPrimary),
        sortOrder: idx,
      })),
      variants: variants.map((v) => ({
        ...(v._id ? { _id: v._id } : {}),
        sku: v.sku.trim().toUpperCase(),
        size: v.size.trim(),
        sizeSystem: v.sizeSystem,
        colorName: v.colorName || '',
        colorHex: v.colorHex || '',
        stock: Number(v.stock),
        isActive: Boolean(v.isActive),
      })),
      attributes,
    };

    try {
      if (isEdit) {
        await updateProduct({ productId, ...payload }).unwrap();
        toast.success('Product updated');
      } else {
        await createProduct(payload).unwrap();
        toast.success('Product created');
      }
      navigate('/admin/productlist');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save product');
    }
  };

  return (
    <AdminLayout
      title={isEdit ? 'Edit Product' : 'Create Product'}
      subtitle='Supports apparel today and future footwear categories through product-type attributes.'
      actions={
        <Link
          to='/admin/productlist'
          className='border border-[#E5E5E5] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#171717]'
        >
          Back to Products
        </Link>
      }
    >
      <Meta
        title={isEdit ? 'Edit Product | SWAGGIN Admin' : 'Create Product | SWAGGIN Admin'}
      />

      {isEdit && isLoading ? (
        <Loader />
      ) : (
        <form onSubmit={handleSubmit} className='space-y-8'>
          <div className='grid grid-cols-1 gap-8 lg:grid-cols-12'>
            {/* Core Product Info */}
            <div className='lg:col-span-7 border border-[#E5E5E5] bg-white p-6 space-y-4'>
              <h2 className='font-display text-lg font-bold uppercase tracking-tight'>
                Basic Information
              </h2>

              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                <div>
                  <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                    Name
                  </label>
                  <input
                    type='text'
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                  />
                </div>
                <div>
                  <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                    Slug
                  </label>
                  <input
                    type='text'
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder='auto-generated if empty'
                    className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                  />
                </div>
              </div>

              <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
                <div>
                  <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                    Category
                  </label>
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className='mt-1 w-full border border-[#E5E5E5] bg-white px-3 py-2 text-sm'
                  >
                    {(categories || []).map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} {!c.isActive ? '(Inactive)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                    Product Type
                  </label>
                  <select
                    value={productType}
                    onChange={(e) => setProductType(e.target.value)}
                    className='mt-1 w-full border border-[#E5E5E5] bg-white px-3 py-2 text-sm'
                  >
                    <option value='apparel'>Apparel</option>
                    <option value='footwear'>Footwear (Future)</option>
                  </select>
                </div>
                <div>
                  <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                    Brand
                  </label>
                  <input
                    type='text'
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                  />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                    Selling Price (₹ INR)
                  </label>
                  <input
                    type='number'
                    min={1}
                    required
                    value={sellingPriceRupees}
                    onChange={(e) => setSellingPriceRupees(e.target.value)}
                    className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                  />
                </div>
                <div>
                  <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                    MRP (₹ INR)
                  </label>
                  <input
                    type='number'
                    min={1}
                    value={mrpRupees}
                    onChange={(e) => setMrpRupees(e.target.value)}
                    className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                  />
                </div>
              </div>

              <div>
                <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                  Short Description
                </label>
                <input
                  type='text'
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                />
              </div>

              <div>
                <label className='block text-xs uppercase tracking-wider text-[#737373]'>
                  Detailed Description
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className='mt-1 w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                />
              </div>

              <div className='flex flex-wrap gap-6 pt-2'>
                <label className='inline-flex items-center gap-2 text-xs text-[#171717]'>
                  <input
                    type='checkbox'
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className='h-4 w-4 accent-[#171717]'
                  />
                  <span>Active (Visible on Storefront)</span>
                </label>
                <label className='inline-flex items-center gap-2 text-xs text-[#171717]'>
                  <input
                    type='checkbox'
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className='h-4 w-4 accent-[#171717]'
                  />
                  <span>Featured in Drop</span>
                </label>
              </div>
            </div>

            {/* Product Type Attributes + SEO */}
            <div className='lg:col-span-5 space-y-6'>
              <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
                <h2 className='font-display text-lg font-bold uppercase tracking-tight'>
                  {productType === 'footwear'
                    ? 'Footwear Attributes'
                    : 'Apparel Attributes'}
                </h2>

                {productType === 'apparel' ? (
                  <>
                    <input
                      type='text'
                      placeholder='Fit (e.g. Oversized Boxy Fit)'
                      value={attributes.fit || ''}
                      onChange={(e) =>
                        setAttributes({ ...attributes, fit: e.target.value })
                      }
                      className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                    />
                    <div className='grid grid-cols-2 gap-3'>
                      <input
                        type='text'
                        placeholder='Fabric Composition'
                        value={attributes.fabricComposition || ''}
                        onChange={(e) =>
                          setAttributes({
                            ...attributes,
                            fabricComposition: e.target.value,
                          })
                        }
                        className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                      />
                      <input
                        type='number'
                        placeholder='Fabric GSM'
                        value={attributes.fabricGsm || ''}
                        onChange={(e) =>
                          setAttributes({
                            ...attributes,
                            fabricGsm: Number(e.target.value),
                          })
                        }
                        className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                      />
                    </div>
                    <div className='grid grid-cols-2 gap-3'>
                      <input
                        type='text'
                        placeholder='Neck Type'
                        value={attributes.neckType || ''}
                        onChange={(e) =>
                          setAttributes({
                            ...attributes,
                            neckType: e.target.value,
                          })
                        }
                        className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                      />
                      <input
                        type='text'
                        placeholder='Sleeve Type'
                        value={attributes.sleeveType || ''}
                        onChange={(e) =>
                          setAttributes({
                            ...attributes,
                            sleeveType: e.target.value,
                          })
                        }
                        className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder='Wash & Care Instructions'
                      value={attributes.careInstructions || ''}
                      onChange={(e) =>
                        setAttributes({
                          ...attributes,
                          careInstructions: e.target.value,
                        })
                      }
                      className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                    />
                  </>
                ) : (
                  <>
                    <input
                      type='text'
                      placeholder='Upper Material'
                      value={attributes.upperMaterial || ''}
                      onChange={(e) =>
                        setAttributes({
                          ...attributes,
                          upperMaterial: e.target.value,
                        })
                      }
                      className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                    />
                    <input
                      type='text'
                      placeholder='Sole Material'
                      value={attributes.soleMaterial || ''}
                      onChange={(e) =>
                        setAttributes({
                          ...attributes,
                          soleMaterial: e.target.value,
                        })
                      }
                      className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                    />
                    <input
                      type='text'
                      placeholder='Closure Type'
                      value={attributes.closureType || ''}
                      onChange={(e) =>
                        setAttributes({
                          ...attributes,
                          closureType: e.target.value,
                        })
                      }
                      className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                    />
                  </>
                )}
              </div>

              <div className='border border-[#E5E5E5] bg-white p-6 space-y-3'>
                <h2 className='font-display text-lg font-bold uppercase tracking-tight'>
                  SEO Metadata
                </h2>
                <input
                  type='text'
                  placeholder='SEO Title'
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                />
                <textarea
                  rows={2}
                  placeholder='SEO Description'
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
                />
              </div>
            </div>
          </div>

          {/* Product Images */}
          <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
              <h2 className='font-display text-lg font-bold uppercase tracking-tight'>
                Product Images ({images.length})
              </h2>
              <label className='cursor-pointer border border-[#171717] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#171717]'>
                {uploading ? 'Uploading...' : 'Upload JPG / PNG / WebP'}
                <input
                  type='file'
                  multiple
                  accept='image/jpeg,image/png,image/webp'
                  onChange={handleImageUpload}
                  className='hidden'
                />
              </label>
            </div>

            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
              {images.map((img, idx) => (
                <div
                  key={`${img.url}-${idx}`}
                  className='border border-[#E5E5E5] p-3 space-y-2'
                >
                  <img
                    src={img.url}
                    alt={img.alt || 'Product'}
                    className='h-40 w-full object-cover bg-[#F0EEE9]'
                  />
                  <input
                    type='text'
                    value={img.url}
                    onChange={(e) =>
                      setImages(
                        images.map((item, i) =>
                          i === idx ? { ...item, url: e.target.value } : item
                        )
                      )
                    }
                    placeholder='Image URL'
                    className='w-full border border-[#E5E5E5] px-2 py-1 text-xs'
                  />
                  <input
                    type='text'
                    value={img.alt || ''}
                    onChange={(e) =>
                      setImages(
                        images.map((item, i) =>
                          i === idx ? { ...item, alt: e.target.value } : item
                        )
                      )
                    }
                    placeholder='Descriptive alt text'
                    className='w-full border border-[#E5E5E5] px-2 py-1 text-xs'
                  />
                  <div className='flex items-center justify-between text-xs'>
                    <button
                      type='button'
                      onClick={() => setPrimaryImage(idx)}
                      className={`px-2 py-1 font-semibold uppercase ${
                        img.isPrimary
                          ? 'bg-[#C6F432] text-[#171717]'
                          : 'bg-[#F0EEE9] text-[#737373]'
                      }`}
                    >
                      {img.isPrimary ? 'Primary' : 'Set Primary'}
                    </button>
                    <div className='flex items-center gap-1'>
                      <button
                        type='button'
                        onClick={() => moveImage(idx, -1)}
                        className='p-1 border border-[#E5E5E5]'
                        aria-label='Move up'
                      >
                        <ArrowUp className='h-3 w-3' />
                      </button>
                      <button
                        type='button'
                        onClick={() => moveImage(idx, 1)}
                        className='p-1 border border-[#E5E5E5]'
                        aria-label='Move down'
                      >
                        <ArrowDown className='h-3 w-3' />
                      </button>
                      <button
                        type='button'
                        onClick={() =>
                          setImages(images.filter((_, i) => i !== idx))
                        }
                        className='p-1 text-[#DC2626]'
                        aria-label='Remove image'
                      >
                        <Trash2 className='h-3.5 w-3.5' />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Variants & SKU Inventory */}
          <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='font-display text-lg font-bold uppercase tracking-tight'>
                Variants &amp; Inventory ({variants.length})
              </h2>
              <button
                type='button'
                onClick={() =>
                  setVariants([...variants, { ...emptyVariant }])
                }
                className='inline-flex items-center gap-1.5 border border-[#171717] px-3 py-2 text-xs font-semibold uppercase tracking-wider'
              >
                <Plus className='h-3.5 w-3.5' />
                Add Variant
              </button>
            </div>

            <div className='overflow-x-auto'>
              <table className='w-full text-left text-xs'>
                <thead className='border-b border-[#E5E5E5] bg-[#F0EEE9] uppercase text-[#737373]'>
                  <tr>
                    <th className='px-2 py-2'>SKU</th>
                    <th className='px-2 py-2'>Size</th>
                    <th className='px-2 py-2'>System</th>
                    <th className='px-2 py-2'>Colour</th>
                    <th className='px-2 py-2'>Hex</th>
                    <th className='px-2 py-2'>Stock</th>
                    <th className='px-2 py-2'>Active</th>
                    <th className='px-2 py-2'></th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-[#E5E5E5]'>
                  {variants.map((v, idx) => (
                    <tr key={v._id || idx}>
                      <td className='p-2'>
                        <input
                          type='text'
                          required
                          value={v.sku}
                          onChange={(e) =>
                            handleVariantChange(idx, 'sku', e.target.value)
                          }
                          placeholder='SWG-NEW-BLK-M'
                          className='w-36 border border-[#E5E5E5] px-2 py-1.5 font-mono'
                        />
                      </td>
                      <td className='p-2'>
                        <input
                          type='text'
                          required
                          value={v.size}
                          onChange={(e) =>
                            handleVariantChange(idx, 'size', e.target.value)
                          }
                          className='w-16 border border-[#E5E5E5] px-2 py-1.5'
                        />
                      </td>
                      <td className='p-2'>
                        <select
                          value={v.sizeSystem}
                          onChange={(e) =>
                            handleVariantChange(idx, 'sizeSystem', e.target.value)
                          }
                          className='border border-[#E5E5E5] bg-white px-2 py-1.5'
                        >
                          <option value='APPAREL'>APPAREL</option>
                          <option value='UK'>UK</option>
                          <option value='EU'>EU</option>
                        </select>
                      </td>
                      <td className='p-2'>
                        <input
                          type='text'
                          value={v.colorName}
                          onChange={(e) =>
                            handleVariantChange(idx, 'colorName', e.target.value)
                          }
                          className='w-28 border border-[#E5E5E5] px-2 py-1.5'
                        />
                      </td>
                      <td className='p-2'>
                        <input
                          type='text'
                          value={v.colorHex}
                          onChange={(e) =>
                            handleVariantChange(idx, 'colorHex', e.target.value)
                          }
                          className='w-20 border border-[#E5E5E5] px-2 py-1.5 font-mono'
                        />
                      </td>
                      <td className='p-2'>
                        <input
                          type='number'
                          min={0}
                          required
                          value={v.stock}
                          onChange={(e) =>
                            handleVariantChange(
                              idx,
                              'stock',
                              Number(e.target.value)
                            )
                          }
                          className='w-20 border border-[#E5E5E5] px-2 py-1.5'
                        />
                      </td>
                      <td className='p-2'>
                        <input
                          type='checkbox'
                          checked={v.isActive}
                          onChange={(e) =>
                            handleVariantChange(idx, 'isActive', e.target.checked)
                          }
                          className='h-4 w-4 accent-[#171717]'
                        />
                      </td>
                      <td className='p-2 text-right'>
                        {variants.length > 1 && (
                          <button
                            type='button'
                            onClick={() =>
                              setVariants(variants.filter((_, i) => i !== idx))
                            }
                            className='text-[#DC2626]'
                          >
                            <Trash2 className='h-4 w-4' />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <button
            type='submit'
            disabled={creating || updating}
            className='bg-[#171717] px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
          >
            {creating || updating
              ? 'Saving...'
              : isEdit
                ? 'Save Product Changes'
                : 'Create Product'}
          </button>
        </form>
      )}
    </AdminLayout>
  );
};

export default ProductEditScreen;
