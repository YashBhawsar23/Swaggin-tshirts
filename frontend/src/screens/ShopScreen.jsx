import { useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import Meta from '../components/Meta';
import ProductCard from '../components/ProductCard';
import Message from '../components/Message';
import Paginate from '../components/Paginate';
import { ProductGridSkeleton } from '../components/Loader';
import { useGetProductsQuery } from '../slices/productsApiSlice';
import { useGetStoreConfigQuery } from '../slices/storeApiSlice';

const ShopScreen = () => {
  const { keyword = '', pageNumber = 1 } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const categorySlug = searchParams.get('category') || '';

  const { data: storeConfig } = useGetStoreConfigQuery();
  const { data, isLoading, error } = useGetProductsQuery({
    keyword,
    category: categorySlug,
    sort,
    pageNumber,
  });

  const activeCategories = storeConfig?.activeCategories || [];
  const products = data?.products || [];

  const handleSortChange = (nextSort) => {
    setSort(nextSort);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('sort', nextSort);
    setSearchParams(nextParams);
  };

  return (
    <div className='mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8'>
      <Meta
        title={
          keyword
            ? `Search: ${keyword} | SWAGGIN`
            : 'Shop Drop 001 — Oversized T-Shirts | SWAGGIN'
        }
        description='Explore Swaggin Drop 001 oversized T-shirts in INR.'
        canonicalPath='/shop'
      />

      <nav
        aria-label='Breadcrumb'
        className='mb-4 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#595959]'
      >
        <Link to='/' className='hover:text-[#171717] py-1'>
          Home
        </Link>
        <span aria-hidden='true'>/</span>
        <span className='text-[#171717]'>
          {keyword ? 'Search' : 'Shop'}
        </span>
      </nav>

      <div className='flex flex-col gap-5 border-b border-[#E5E5E5] pb-7 md:flex-row md:items-end md:justify-between'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#595959]'>
            {keyword ? `Search results for "${keyword}"` : 'Drop 001 Collection'}
          </p>
          <h1 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
            {keyword ? 'SEARCH RESULTS' : 'OVERSIZED T-SHIRTS'}
          </h1>
          <div className='mt-1.5 flex flex-wrap items-center gap-3'>
            <p className='text-sm text-[#595959]'>
              {data?.total ?? products.length}{' '}
              {(data?.total ?? products.length) === 1 ? 'piece' : 'pieces'}{' '}
              available
            </p>
            {keyword && (
              <Link
                to='/shop'
                className='inline-flex items-center gap-1.5 border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[#171717] hover:border-[#171717]'
              >
                Clear &ldquo;{keyword}&rdquo;
                <X className='h-3 w-3' />
              </Link>
            )}
          </div>
        </div>

        <div className='flex flex-wrap items-center gap-3'>
          {activeCategories.length > 1 && (
            <div className='flex flex-wrap gap-2'>
              <button
                type='button'
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('category');
                  setSearchParams(next);
                }}
                className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border ${
                  !categorySlug
                    ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                    : 'bg-white text-[#171717] border-[#E5E5E5]'
                }`}
              >
                All
              </button>
              {activeCategories.map((cat) => (
                <button
                  key={cat._id}
                  type='button'
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.set('category', cat.slug);
                    setSearchParams(next);
                  }}
                  className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border ${
                    categorySlug === cat.slug
                      ? 'bg-[#171717] text-[#FAF9F6] border-[#171717]'
                      : 'bg-white text-[#171717] border-[#E5E5E5]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          <div className='flex items-center gap-2.5'>
            <label
              htmlFor='shop-sort'
              className='text-xs uppercase tracking-[0.12em] text-[#595959]'
            >
              Sort
            </label>
            <select
              id='shop-sort'
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
              aria-label='Sort products'
              className='border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-xs font-medium text-[#171717] leading-normal focus:border-[#171717] focus:outline-none cursor-pointer'
            >
              <option value='newest'>Newest</option>
              <option value='price_asc'>Price: Low to High</option>
              <option value='price_desc'>Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div className='mt-8'>
        {isLoading ? (
          <ProductGridSkeleton count={5} />
        ) : error ? (
          <Message variant='danger'>
            {error?.data?.message || 'Error loading products.'}
          </Message>
        ) : products.length === 0 ? (
          <div className='border border-[#E5E5E5] bg-white px-6 py-16 text-center space-y-4'>
            <p className='text-base text-[#595959]'>
              {keyword
                ? `No Drop 001 pieces matched "${keyword}".`
                : 'No products matched your filter.'}
            </p>
            <Link
              to='/shop'
              className='inline-flex items-center gap-2 bg-[#171717] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]'
            >
              View All Drop 001
              <ArrowRight className='h-4 w-4' />
            </Link>
          </div>
        ) : (
          <>
            <div className='grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5'>
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            <Paginate
              pages={data?.pages}
              page={data?.page}
              keyword={keyword}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ShopScreen;
