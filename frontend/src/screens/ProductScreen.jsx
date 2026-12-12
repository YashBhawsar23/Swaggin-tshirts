import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Ruler, ChevronDown, Minus, Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import Loader from '../components/Loader';
import Message from '../components/Message';
import Rating from '../components/Rating';
import ProductCard from '../components/ProductCard';
import ProductImageGallery from '../components/ProductImageGallery';
import SizeGuideModal from '../components/SizeGuideModal';
import { resolveProductGallery } from '../config/imageConfig';
import { formatINR, calculateDiscountPercent } from '../utils/currency';
import { addToCart } from '../slices/cartSlice';
import { toggleGuestWishlistId, setWishlistIds } from '../slices/wishlistSlice';
import {
  useGetProductDetailsQuery,
  useGetProductsQuery,
  useCreateReviewMutation,
} from '../slices/productsApiSlice';
import { useToggleWishlistApiMutation } from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';

const ProductScreen = () => {
  const { id: idOrSlug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    data: product,
    isLoading,
    error,
    refetch,
  } = useGetProductDetailsQuery(idOrSlug);
  const { data: collectionData } = useGetProductsQuery({});
  const [createReview, { isLoading: loadingReview }] =
    useCreateReviewMutation();
  const [toggleWishlistApi] = useToggleWishlistApiMutation();

  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [qty, setQty] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [sizeError, setSizeError] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const activeVariants = useMemo(
    () => (product?.variants || []).filter((v) => v.isActive),
    [product]
  );

  const colorOptions = useMemo(() => {
    const map = new Map();
    for (const v of activeVariants) {
      const key = v.colorName || 'Default';
      if (!map.has(key)) {
        map.set(key, v.colorHex || '#171717');
      }
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [activeVariants]);

  useEffect(() => {
    if (colorOptions.length > 0) {
      setSelectedColor(colorOptions[0].name);
      setSelectedVariantId('');
      setSizeError('');
      setQty(1);
    }
  }, [product?._id, colorOptions]);

  const variantsForColor = useMemo(() => {
    if (!selectedColor) return activeVariants;
    return activeVariants.filter(
      (v) => (v.colorName || 'Default') === selectedColor
    );
  }, [activeVariants, selectedColor]);

  const selectedVariant = useMemo(
    () => activeVariants.find((v) => v._id === selectedVariantId) || null,
    [activeVariants, selectedVariantId]
  );

  const galleryImages = useMemo(
    () => resolveProductGallery(product, selectedVariant),
    [product, selectedVariant]
  );

  const effectivePricePaise =
    selectedVariant?.priceOverridePaise ?? product?.sellingPricePaise ?? 0;
  const discountPercent = calculateDiscountPercent(
    product?.mrpPaise,
    effectivePricePaise
  );

  const isWishlisted = product
    ? userInfo
      ? (userInfo.wishlist || []).includes(product._id)
      : guestWishlist.includes(product._id)
    : false;

  const relatedProducts = (collectionData?.products || [])
    .filter((p) => p._id !== product?._id)
    .slice(0, 4);

  const cleanDescription = (product?.description || '').replace(
    /\s*Development placeholder product data\.?/gi,
    ''
  );

  const maxQty = selectedVariant ? Math.min(selectedVariant.stock, 10) : 10;

  const handleSelectColor = (colorName) => {
    setSelectedColor(colorName);
    setSelectedVariantId('');
    setSizeError('');
    setQty(1);
  };

  const handleSelectVariant = (variant) => {
    setSelectedVariantId(variant._id);
    setSizeError('');
    setQty(1);
  };

  const buildCartPayload = () => {
    const primarySrc = galleryImages[0]?.src || '';
    return {
      productId: product._id,
      variantId: selectedVariant._id,
      sku: selectedVariant.sku,
      slug: product.slug,
      name: product.name,
      image: primarySrc,
      size: selectedVariant.size,
      sizeSystem: selectedVariant.sizeSystem,
      colorName: selectedVariant.colorName,
      colorHex: selectedVariant.colorHex,
      unitPricePaise: effectivePricePaise,
      stock: selectedVariant.stock,
      qty,
    };
  };

  const handleAddToBag = () => {
    if (!selectedVariant) {
      setSizeError('Please select a size before adding to your bag.');
      return;
    }
    if (selectedVariant.stock < 1) {
      setSizeError('Selected size is currently out of stock.');
      return;
    }
    dispatch(addToCart(buildCartPayload()));
    toast.success(`Added to bag — ${product.name} (${selectedVariant.size})`);
  };

  const handleBuyNow = () => {
    if (!selectedVariant) {
      setSizeError('Please select a size to continue.');
      return;
    }
    if (selectedVariant.stock < 1) {
      setSizeError('Selected size is currently out of stock.');
      return;
    }
    dispatch(addToCart(buildCartPayload()));
    navigate(userInfo ? '/shipping' : '/login?redirect=/shipping');
  };

  const handleToggleWishlist = async () => {
    if (!product) return;
    if (userInfo) {
      try {
        const res = await toggleWishlistApi(product._id).unwrap();
        dispatch(setCredentials({ ...userInfo, wishlist: res.wishlist }));
        dispatch(setWishlistIds(res.wishlist));
        toast.success(
          res.action === 'added' ? 'Saved to wishlist' : 'Removed from wishlist'
        );
      } catch (err) {
        toast.error(err?.data?.message || 'Unable to update wishlist');
      }
    } else {
      dispatch(toggleGuestWishlistId(product._id));
      toast.success(
        isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist'
      );
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await createReview({
        productId: product._id,
        rating,
        comment,
      }).unwrap();
      toast.success('Review submitted');
      setComment('');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error || 'Failed to submit review');
    }
  };

  if (isLoading) return <Loader label='Loading product...' />;
  if (error || !product) {
    return (
      <div className='mx-auto max-w-3xl px-4 py-16'>
        <Message variant='danger'>
          {error?.data?.message || 'Product not found.'}
        </Message>
        <Link
          to='/shop'
          className='mt-6 inline-block border border-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]'
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const totalStock = activeVariants.reduce((sum, v) => sum + v.stock, 0);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: product.name,
        description: cleanDescription,
        image: galleryImages.filter((g) => g.src).map((g) => g.src),
        brand: { '@type': 'Brand', name: product.brand || 'Swaggin' },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: (effectivePricePaise / 100).toFixed(2),
          availability:
            totalStock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
        },
        ...(product.numReviews > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: product.rating,
                reviewCount: product.numReviews,
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: '/shop' },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.name,
            item: `/product/${product.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className='mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8'>
      <Meta
        title={product.seoTitle || `${product.name} | SWAGGIN`}
        description={
          product.seoDescription || product.shortDescription || cleanDescription
        }
        canonicalPath={`/product/${product.slug}`}
        ogImage={galleryImages[0]?.src || ''}
        ogType='product'
        structuredData={structuredData}
      />

      {/* Breadcrumb */}
      <nav
        aria-label='Breadcrumb'
        className='mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-[#595959]'
      >
        <Link to='/' className='py-1 hover:text-[#171717]'>
          Home
        </Link>
        <span aria-hidden='true'>/</span>
        <Link to='/shop' className='py-1 hover:text-[#171717]'>
          {product.category?.name || 'Shop'}
        </Link>
        <span aria-hidden='true'>/</span>
        <span className='py-1 text-[#171717]'>{product.name}</span>
      </nav>

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-14'>
        {/* Left: Spotlight Photography Gallery */}
        <div className='lg:col-span-6'>
          <ProductImageGallery
            images={galleryImages}
            productName={product.name}
          />
        </div>

        {/* Right: Product Info & Purchase Controls */}
        <div className='lg:col-span-6 lg:sticky lg:top-24 lg:self-start space-y-5'>
          <div className='border-b border-[#E5E5E5] pb-5 space-y-2'>
            <p className='text-[11px] font-semibold uppercase tracking-[0.16em] text-[#595959]'>
              {product.category?.name} ·{' '}
              {product.attributes?.fit || 'Oversized Fit'}
            </p>
            <h1 className='font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#171717]'>
              {product.name}
            </h1>

            {product.shortDescription && (
              <p className='text-sm italic text-[#595959]'>
                {product.shortDescription}
              </p>
            )}

            {product.numReviews > 0 && (
              <Rating
                value={product.rating}
                text={`(${product.numReviews} review${product.numReviews === 1 ? '' : 's'})`}
              />
            )}

            <div className='pt-2 flex flex-wrap items-baseline gap-3'>
              <span className='font-display text-2xl font-bold text-[#171717]'>
                {formatINR(effectivePricePaise)}
              </span>
              {product.mrpPaise > effectivePricePaise && (
                <>
                  <span className='text-sm text-[#595959] line-through'>
                    {formatINR(product.mrpPaise)}
                  </span>
                  <span className='border border-[#E5E5E5] bg-[#F0EEE9] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#171717]'>
                    Save {discountPercent}%
                  </span>
                </>
              )}
            </div>
            <p className='text-xs text-[#595959]'>
              Inclusive of all applicable taxes.
            </p>
          </div>

          <p className='text-sm text-[#595959] leading-relaxed'>
            {cleanDescription}
          </p>

          {/* Colour Selector (only shown when multiple colours exist) */}
          {colorOptions.length > 1 && (
            <div className='space-y-2.5'>
              <p className='text-xs uppercase tracking-[0.14em] text-[#737373]'>
                Colour:{' '}
                <span className='font-semibold text-[#171717]'>
                  {selectedColor}
                </span>
              </p>
              <div className='flex flex-wrap gap-2.5'>
                {colorOptions.map((c) => (
                  <button
                    key={c.name}
                    type='button'
                    onClick={() => handleSelectColor(c.name)}
                    aria-label={`Select colour ${c.name}`}
                    aria-pressed={selectedColor === c.name}
                    className={`flex items-center gap-2 border px-3 py-2 text-xs font-medium transition-colors ${
                      selectedColor === c.name
                        ? 'border-[#171717] bg-[#F0EEE9] text-[#171717]'
                        : 'border-[#E5E5E5] bg-white text-[#737373] hover:border-[#171717]'
                    }`}
                  >
                    <span
                      className='h-3.5 w-3.5 rounded-full border border-black/20'
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <span className='text-xs uppercase tracking-[0.14em] text-[#737373]'>
                Select Size{' '}
                {selectedVariant && (
                  <strong className='text-[#171717]'>
                    ({selectedVariant.size})
                  </strong>
                )}
              </span>
              <button
                type='button'
                onClick={() => setSizeGuideOpen(true)}
                className='inline-flex min-h-[36px] items-center gap-1.5 py-1 text-xs font-medium uppercase tracking-[0.12em] text-[#171717] underline underline-offset-4 hover:opacity-75'
              >
                <Ruler className='h-3.5 w-3.5' />
                Size Guide
              </button>
            </div>

            <div
              className={`grid gap-2 ${
                variantsForColor.length <= 4
                  ? 'grid-cols-4'
                  : 'grid-cols-5'
              }`}
              role='radiogroup'
              aria-label='Available sizes'
            >
              {variantsForColor.map((variant) => {
                const outOfStock = variant.stock <= 0;
                const isSelected = selectedVariantId === variant._id;
                return (
                  <button
                    key={variant._id}
                    type='button'
                    disabled={outOfStock}
                    onClick={() => handleSelectVariant(variant)}
                    aria-checked={isSelected}
                    role='radio'
                    className={`h-11 border text-xs font-semibold uppercase tracking-wider transition-colors ${
                      outOfStock
                        ? 'cursor-not-allowed border-[#E5E5E5] bg-[#F0EEE9] text-[#737373]/50 line-through'
                        : isSelected
                          ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                          : 'border-[#E5E5E5] bg-white text-[#171717] hover:border-[#171717]'
                    }`}
                  >
                    {variant.size}
                  </button>
                );
              })}
            </div>

            {selectedVariant && (
              <p
                className={`text-xs font-medium ${
                  selectedVariant.stock <= 5
                    ? 'text-[#DC2626]'
                    : 'text-[#15803D]'
                }`}
              >
                {selectedVariant.stock <= 5
                  ? `Only ${selectedVariant.stock} left in ${selectedVariant.size}`
                  : `In Stock (${selectedVariant.stock} available)`}
              </p>
            )}

            {sizeError && <Message variant='danger'>{sizeError}</Message>}
          </div>

          {/* Quantity Stepper + Actions */}
          <div className='space-y-2.5 pt-1'>
            <div className='flex items-stretch gap-2.5'>
              <div
                className='inline-flex h-12 shrink-0 items-center border border-[#E5E5E5] bg-white'
                aria-label='Quantity selector'
              >
                <button
                  type='button'
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label='Decrease quantity'
                  className='flex h-full w-10 items-center justify-center text-[#171717] transition-colors hover:bg-[#F0EEE9] disabled:opacity-35'
                >
                  <Minus className='h-3.5 w-3.5' />
                </button>
                <span
                  aria-live='polite'
                  className='w-9 text-center text-sm font-semibold tabular-nums text-[#171717]'
                >
                  {qty}
                </span>
                <button
                  type='button'
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                  disabled={qty >= maxQty}
                  aria-label='Increase quantity'
                  className='flex h-full w-10 items-center justify-center text-[#171717] transition-colors hover:bg-[#F0EEE9] disabled:opacity-35'
                >
                  <Plus className='h-3.5 w-3.5' />
                </button>
              </div>

              <button
                type='button'
                onClick={handleAddToBag}
                disabled={totalStock === 0}
                className='h-12 flex-1 bg-[#171717] px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:bg-[#737373]'
              >
                {totalStock === 0 ? 'Sold Out' : 'Add to Bag'}
              </button>

              <button
                type='button'
                onClick={handleToggleWishlist}
                aria-label={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                className={`flex h-12 w-12 shrink-0 items-center justify-center border transition-colors ${
                  isWishlisted
                    ? 'border-[#171717] bg-[#F0EEE9] text-[#171717]'
                    : 'border-[#E5E5E5] bg-white text-[#171717] hover:border-[#171717]'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? 'fill-[#171717]' : ''}`}
                />
              </button>
            </div>

            <button
              type='button'
              onClick={handleBuyNow}
              disabled={totalStock === 0}
              className='h-11 w-full border border-[#171717] bg-white px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] transition-colors hover:bg-[#171717] hover:text-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-40'
            >
              Buy Now
            </button>

            <p className='pt-1 text-[11px] uppercase tracking-[0.12em] text-[#737373]'>
              {product.attributes?.fabricGsm ? `${product.attributes.fabricGsm} GSM Heavyweight Cotton · ` : ''}
              Free Shipping Across India
            </p>
          </div>

          {/* Expandable Details Accordions */}
          <div className='divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]'>
            <details className='group py-3.5' open>
              <summary className='flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]'>
                <span>Product Details &amp; Fabric</span>
                <ChevronDown className='h-4 w-4 transition-transform group-open:rotate-180' />
              </summary>
              <div className='mt-3 space-y-1.5 text-sm text-[#737373]'>
                <p>
                  <strong className='text-[#171717]'>Fit:</strong>{' '}
                  {product.attributes?.fit || 'Oversized Boxy Fit'}
                </p>
                {selectedColor && (
                  <p>
                    <strong className='text-[#171717]'>Colour:</strong>{' '}
                    {selectedColor}
                  </p>
                )}
                <p>
                  <strong className='text-[#171717]'>Fabric:</strong>{' '}
                  {product.attributes?.fabricComposition || '100% Combed Cotton'}{' '}
                  {product.attributes?.fabricGsm
                    ? `(${product.attributes.fabricGsm} GSM)`
                    : ''}
                </p>
                <p>
                  <strong className='text-[#171717]'>Neck &amp; Sleeve:</strong>{' '}
                  {product.attributes?.neckType || 'Crew Neck'} ·{' '}
                  {product.attributes?.sleeveType || 'Drop-Shoulder Half Sleeve'}
                </p>
              </div>
            </details>

            <details className='group py-3.5'>
              <summary className='flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]'>
                <span>Wash &amp; Care Instructions</span>
                <ChevronDown className='h-4 w-4 transition-transform group-open:rotate-180' />
              </summary>
              <p className='mt-2.5 text-sm text-[#737373] leading-relaxed'>
                {product.attributes?.careInstructions}
              </p>
            </details>

            <details className='group py-3.5'>
              <summary className='flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]'>
                <span>Shipping &amp; Returns</span>
                <ChevronDown className='h-4 w-4 transition-transform group-open:rotate-180' />
              </summary>
              <p className='mt-2.5 text-sm text-[#737373] leading-relaxed'>
                Free standard shipping across India on all orders. See our{' '}
                <Link to='/shipping-policy' className='underline text-[#171717]'>
                  Shipping Policy
                </Link>{' '}
                and{' '}
                <Link to='/returns-policy' className='underline text-[#171717]'>
                  Return Policy
                </Link>{' '}
                for full details.
              </p>
            </details>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className='mt-16 border-t border-[#E5E5E5] pt-12'>
        <div className='grid grid-cols-1 gap-10 lg:grid-cols-12'>
          <div className='lg:col-span-6 space-y-5'>
            <h2 className='font-display text-2xl font-bold uppercase tracking-tight text-[#171717]'>
              Customer Reviews
            </h2>
            {product.reviews.length === 0 ? (
              <Message variant='info'>
                No reviews yet for this piece. Be the first verified customer to
                leave a review.
              </Message>
            ) : (
              <div className='space-y-4'>
                {product.reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className='border border-[#E5E5E5] bg-white p-4 space-y-2'
                  >
                    <div className='flex items-center justify-between'>
                      <span className='text-sm font-semibold text-[#171717]'>
                        {rev.name}
                      </span>
                      <span className='text-xs text-[#737373]'>
                        {new Date(rev.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <Rating value={rev.rating} />
                    <p className='text-sm text-[#737373]'>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className='lg:col-span-6'>
            <div className='border border-[#E5E5E5] bg-white p-6'>
              <h3 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
                Write a Review
              </h3>
              {userInfo ? (
                <form onSubmit={handleReviewSubmit} className='mt-4 space-y-4'>
                  <div>
                    <label
                      htmlFor='review-rating'
                      className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
                    >
                      Rating
                    </label>
                    <select
                      id='review-rating'
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className='mt-1.5 h-11 w-full border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none'
                    >
                      <option value={5}>5 — Excellent</option>
                      <option value={4}>4 — Very Good</option>
                      <option value={3}>3 — Good</option>
                      <option value={2}>2 — Fair</option>
                      <option value={1}>1 — Poor</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor='review-comment'
                      className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
                    >
                      Comment
                    </label>
                    <textarea
                      id='review-comment'
                      rows={3}
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder='Share your feedback on fit, fabric, and drape...'
                      className='mt-1.5 w-full border border-[#E5E5E5] bg-white px-3 py-2.5 text-sm focus:border-[#171717] focus:outline-none'
                    />
                  </div>
                  <button
                    type='submit'
                    disabled={loadingReview}
                    className='min-h-[44px] bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] disabled:opacity-50'
                  >
                    {loadingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p className='mt-3 text-sm text-[#737373]'>
                  Please{' '}
                  <Link
                    to='/login'
                    className='font-semibold text-[#171717] underline'
                  >
                    sign in
                  </Link>{' '}
                  to write a review.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className='mt-16 border-t border-[#E5E5E5] pt-12'>
          <h2 className='font-display text-2xl font-bold uppercase tracking-tight text-[#171717]'>
            More from Drop 001
          </h2>
          <div className='mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4'>
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        productName={product.name}
        sizeChart={product.attributes?.sizeChart}
      />
    </div>
  );
};

export default ProductScreen;
