import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatINR, calculateDiscountPercent } from '../utils/currency';
import { toggleGuestWishlistId, setWishlistIds } from '../slices/wishlistSlice';
import { useToggleWishlistApiMutation } from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';

const ProductCard = ({ product }) => {
  const [hovered, setHovered] = useState(false);
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);
  const [toggleWishlistApi] = useToggleWishlistApiMutation();

  const isWishlisted = userInfo
    ? (userInfo.wishlist || []).includes(product._id)
    : guestWishlist.includes(product._id);

  const primaryImg =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    product.primaryImage;
  const secondaryImg = product.images?.[1]?.url || primaryImg;
  const displayImg = hovered ? secondaryImg : primaryImg;

  const discountPercent = calculateDiscountPercent(
    product.mrpPaise,
    product.sellingPricePaise
  );

  // Deduplicate distinct colorways from active variants
  const colorMap = new Map();
  for (const v of product.variants || []) {
    if (!v.isActive || !v.colorName) continue;
    if (!colorMap.has(v.colorName)) {
      colorMap.set(v.colorName, v.colorHex || '#171717');
    }
  }
  const colors = Array.from(colorMap.entries());

  const totalStock = (product.variants || [])
    .filter((v) => v.isActive)
    .reduce((sum, v) => sum + (v.stock || 0), 0);

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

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

  return (
    <article
      className='group flex flex-col'
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className='relative aspect-[3/4] w-full overflow-hidden bg-[#F0EEE9] border border-[#E5E5E5]'>
        <Link
          to={`/product/${product.slug || product._id}`}
          className='block h-full w-full'
        >
          <img
            src={displayImg}
            alt={
              product.images?.[0]?.alt ||
              `${product.name} — Swaggin Oversized Tee`
            }
            loading='lazy'
            className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]'
          />
        </Link>

        {discountPercent > 0 && (
          <span className='absolute left-3 top-3 bg-[#171717] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C6F432]'>
            {discountPercent}% OFF
          </span>
        )}

        {totalStock === 0 && (
          <span className='absolute left-3 bottom-3 bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626] border border-[#E5E5E5]'>
            Sold Out
          </span>
        )}

        <button
          type='button'
          onClick={handleToggleWishlist}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className='absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-white/90 text-[#171717] border border-[#E5E5E5] transition-colors hover:bg-[#171717] hover:text-white'
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? 'fill-[#171717]' : ''}`}
          />
        </button>
      </div>

      <div className='mt-3.5 flex flex-col gap-1'>
        <p className='text-[11px] uppercase tracking-[0.14em] text-[#737373]'>
          {product.attributes?.fit || 'Oversized Fit'}
        </p>

        <Link
          to={`/product/${product.slug || product._id}`}
          className='font-display text-sm sm:text-base font-semibold text-[#171717] hover:underline underline-offset-4'
        >
          {product.name}
        </Link>

        <div className='flex items-baseline gap-2 mt-0.5'>
          <span className='text-sm font-semibold text-[#171717]'>
            {formatINR(product.sellingPricePaise)}
          </span>
          {product.mrpPaise > product.sellingPricePaise && (
            <span className='text-xs text-[#737373] line-through'>
              {formatINR(product.mrpPaise)}
            </span>
          )}
        </div>

        {colors.length > 0 && (
          <div
            className='mt-1.5 flex items-center gap-1.5'
            aria-label='Available colours'
          >
            {colors.map(([name, hex]) => (
              <span
                key={name}
                title={name}
                className='h-3.5 w-3.5 rounded-full border border-[#171717]/25'
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
