import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import Loader from '../components/Loader';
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
  const activeVariants = (product.variants || []).filter(
    (v) => v.isActive && v.stock > 0
  );
  const [selectedVariantId, setSelectedVariantId] = useState(
    activeVariants[0]?._id || ''
  );

  const selectedVariant = activeVariants.find(
    (v) => v._id === selectedVariantId
  );
  const primaryImg =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    product.primaryImage;

  return (
    <div className='border border-[#E5E5E5] bg-white p-4 flex flex-col justify-between gap-4'>
      <div>
        <Link
          to={`/product/${product.slug || product._id}`}
          className='block aspect-[3/4] overflow-hidden bg-[#F0EEE9] border border-[#E5E5E5]'
        >
          <img
            src={primaryImg}
            alt={product.name}
            className='h-full w-full object-cover'
          />
        </Link>

        <div className='mt-3 space-y-1'>
          <Link
            to={`/product/${product.slug || product._id}`}
            className='font-display text-base font-semibold text-[#171717] hover:underline'
          >
            {product.name}
          </Link>
          <p className='text-sm font-semibold text-[#171717]'>
            {formatINR(product.sellingPricePaise)}
          </p>
        </div>
      </div>

      <div className='space-y-2.5'>
        {activeVariants.length > 0 ? (
          <>
            <select
              value={selectedVariantId}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              aria-label={`Select size for ${product.name}`}
              className='w-full border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-medium text-[#171717]'
            >
              {activeVariants.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.size}
                  {v.colorName ? ` — ${v.colorName}` : ''} ({v.stock} left)
                </option>
              ))}
            </select>

            <button
              type='button'
              onClick={() => onMoveToBag(product, selectedVariant)}
              className='flex w-full items-center justify-center gap-2 bg-[#171717] py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
            >
              <ShoppingBag className='h-3.5 w-3.5' />
              Move to Bag
            </button>
          </>
        ) : (
          <p className='text-xs font-semibold uppercase tracking-wider text-[#DC2626]'>
            Currently Sold Out
          </p>
        )}

        <button
          type='button'
          onClick={() => onRemove(product._id)}
          className='flex w-full items-center justify-center gap-1.5 border border-[#E5E5E5] py-2 text-xs text-[#737373] hover:text-[#DC2626]'
        >
          <Trash2 className='h-3.5 w-3.5' />
          Remove
        </button>
      </div>
    </div>
  );
};

const WishlistScreen = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);

  const {
    data: authWishlist,
    isLoading: loadingAuth,
  } = useGetWishlistQuery(undefined, { skip: !userInfo });
  const {
    data: allProductsData,
    isLoading: loadingProducts,
  } = useGetProductsQuery({}, { skip: Boolean(userInfo) });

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
    const imgUrl =
      variant.images?.[0]?.url ||
      product.images?.[0]?.url ||
      product.primaryImage;
    dispatch(
      addToCart({
        productId: product._id,
        variantId: variant._id,
        sku: variant.sku,
        slug: product.slug,
        name: product.name,
        image: imgUrl,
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
        <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
          Saved Pieces
        </p>
        <h1 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
          Wishlist ({items.length})
        </h1>
      </div>

      {isLoading ? (
        <Loader label='Loading wishlist...' />
      ) : items.length === 0 ? (
        <div className='mt-10 border border-[#E5E5E5] bg-white px-6 py-16 text-center space-y-4'>
          <Heart className='mx-auto h-10 w-10 text-[#737373]' />
          <h2 className='font-display text-xl font-semibold text-[#171717]'>
            No saved items yet
          </h2>
          <p className='text-sm text-[#737373]'>
            Tap the heart icon on any oversized tee to save it here.
          </p>
          <Link
            to='/shop'
            className='inline-block bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]'
          >
            Explore Drop 001
          </Link>
        </div>
      ) : (
        <div className='mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4'>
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
