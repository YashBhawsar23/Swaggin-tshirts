import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import Loader from '../components/Loader';
import ProductCardImage from '../components/ProductCardImage';
import { resolveProductCardImages } from '../config/imageConfig';
import { formatINR } from '../utils/currency';
import { addToCart } from '../slices/cartSlice';
import { toggleGuestWishlistId, setWishlistIds } from '../slices/wishlistSlice';
import { useGetProductsQuery } from '../slices/productsApiSlice';
import {
  useGetWishlistQuery,
  useRemoveWishlistApiMutation,
} from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';

const WishlistCard = ({ product, onRemove, onMoveToBag }) => {
  const allActiveVariants = (product.variants || []).filter(
    (v) => v.isActive && v.stock > 0
  );
  const preferredColorVariants = product.defaultColor
    ? allActiveVariants.filter((v) => v.color === product.defaultColor)
    : allActiveVariants;
  const activeVariants = Array.from(
    (preferredColorVariants.length > 0 ? preferredColorVariants : allActiveVariants)
      .reduce((map, variant) => {
        if (!map.has(variant.size)) map.set(variant.size, variant);
        return map;
      }, new Map())
      .values()
  );
  const [selectedVariantId, setSelectedVariantId] = useState(
    activeVariants[0]?._id || ''
  );

  const selectedVariant = activeVariants.find(
    (v) => v._id === selectedVariantId
  );
  const { primary, secondary } = resolveProductCardImages(product);

  return (
    <article className='group flex h-full flex-col justify-between gap-3'>
      <div>
        <div className='relative overflow-hidden border border-[#E5E5E5] bg-[#ECE9E2]'>
          <Link
            to={`/product/${product.slug || product._id}`}
            className='block h-full w-full'
          >
            <ProductCardImage
              primaryImage={primary}
              secondaryImage={secondary}
              productName={product.name}
            />
          </Link>

          <button
            type='button'
            onClick={() => onRemove(product._id)}
            aria-label={`Remove ${product.name} from wishlist`}
            className='absolute right-2 top-2 flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-white/95 text-[#171717] transition-colors hover:bg-[#B91C1C] hover:text-white hover:border-[#B91C1C]'
          >
            <Trash2 className='h-4 w-4' />
          </button>
        </div>

        <div className='mt-3 space-y-1'>
          <p className='text-[10px] uppercase tracking-[0.14em] text-[#595959]'>
            {product.attributes?.fit || 'Oversized Fit'}
          </p>
          <Link
            to={`/product/${product.slug || product._id}`}
            className='block font-display text-sm sm:text-base font-semibold text-[#171717] hover:underline underline-offset-4'
          >
            {product.name}
          </Link>
          <p className='text-sm font-semibold text-[#171717]'>
            {formatINR(product.sellingPricePaise)}
          </p>
        </div>
      </div>

      <div className='space-y-2.5 pt-1'>
        {activeVariants.length > 0 ? (
          <>
            <div className='flex flex-wrap gap-1.5' role='radiogroup' aria-label={`Select size for ${product.name}`}>
              {activeVariants.slice(0, 6).map((v) => (
                <button
                  key={v._id}
                  type='button'
                  onClick={() => setSelectedVariantId(v._id)}
                  aria-checked={selectedVariantId === v._id}
                  role='radio'
                  className={`min-h-[36px] min-w-[36px] border px-3 py-1.5 text-[11px] font-semibold uppercase transition-colors ${
                    selectedVariantId === v._id
                      ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                      : 'border-[#E5E5E5] bg-white text-[#171717] hover:border-[#171717]'
                  }`}
                >
                  {v.size}
                </button>
              ))}
            </div>

            <button
              type='button'
              onClick={() => onMoveToBag(product, selectedVariant)}
              className='flex h-11 w-full items-center justify-center gap-2 bg-[#171717] text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a]'
            >
              <ShoppingBag className='h-3.5 w-3.5' />
              Move to Bag
            </button>
          </>
        ) : (
          <p className='text-xs font-semibold uppercase tracking-wider text-[#B91C1C]'>
            Currently Sold Out
          </p>
        )}
      </div>
    </article>
  );
};

const WishlistScreen = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);

  const { data: authWishlist, isLoading: loadingAuth } = useGetWishlistQuery(
    undefined,
    { skip: !userInfo }
  );
  const { data: allProductsData, isLoading: loadingProducts } =
    useGetProductsQuery({}, { skip: Boolean(userInfo) });

  const [removeWishlistApi] = useRemoveWishlistApiMutation();

  const items = userInfo
    ? authWishlist || []
    : (allProductsData?.products || []).filter((p) =>
        guestWishlist.includes(p._id)
      );

  const isLoading = userInfo ? loadingAuth : loadingProducts;

  const handleRemove = async (productId) => {
    if (userInfo) {
      try {
        const res = await removeWishlistApi(productId).unwrap();
        dispatch(setCredentials({ ...userInfo, wishlist: res.wishlist }));
        dispatch(setWishlistIds(res.wishlist));
      } catch (err) {
        toast.error(err?.data?.message || 'Unable to remove item');
      }
    } else {
      dispatch(toggleGuestWishlistId(productId));
    }
  };

  const handleMoveToBag = async (product, variant) => {
    if (!variant) {
      toast.error('Please select a size');
      return;
    }
    const { primary } = resolveProductCardImages(product);
    dispatch(
      addToCart({
        productId: product._id,
        variantId: variant._id,
        sku: variant.sku,
        slug: product.slug,
        name: product.name,
        image: primary?.src || '',
        size: variant.size,
        sizeSystem: variant.sizeSystem,
        colorName: variant.colorName,
        colorHex: variant.colorHex,
        unitPricePaise: variant.priceOverridePaise ?? product.sellingPricePaise,
        stock: variant.stock,
        qty: 1,
      })
    );
    await handleRemove(product._id);
    toast.success(`${product.name} (${variant.size}) moved to bag`);
  };

  return (
    <div className='mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8'>
      <Meta title='Wishlist | SWAGGIN' canonicalPath='/wishlist' />

      <div className='border-b border-[#E5E5E5] pb-6'>
        <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#595959]'>
          Saved Pieces
        </p>
        <h1 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
          Wishlist ({items.length})
        </h1>
      </div>

      {isLoading ? (
        <Loader label='Loading wishlist...' />
      ) : items.length === 0 ? (
        <div className='mt-8 border border-[#E5E5E5] bg-white px-6 py-20 text-center space-y-5'>
          <div className='mx-auto flex h-12 w-12 items-center justify-center border border-[#E5E5E5] bg-[#FAF9F6]'>
            <Heart className='h-5 w-5 text-[#171717]' strokeWidth={1.5} />
          </div>
          <div className='space-y-1.5'>
            <h2 className='font-display text-xl font-semibold uppercase tracking-tight text-[#171717]'>
              No saved items yet
            </h2>
            <p className='text-sm text-[#595959]'>
              Tap the heart icon on any oversized tee to save it here.
            </p>
          </div>
          <Link
            to='/shop'
            className='inline-flex items-center gap-2 bg-[#171717] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
          >
            Explore Drop 001
            <ArrowRight className='h-4 w-4' />
          </Link>
        </div>
      ) : (
        <div className='mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6'>
          {items.map((product) => (
            <WishlistCard
              key={product._id}
              product={product}
              onRemove={handleRemove}
              onMoveToBag={handleMoveToBag}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistScreen;
