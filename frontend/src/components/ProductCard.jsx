import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import { toast } from 'react-toastify';
import ProductCardImage from './ProductCardImage';
import { resolveProductCardImages } from '../config/imageConfig';
import { formatINR, calculateDiscountPercent } from '../utils/currency';
import { toggleGuestWishlistId, setWishlistIds } from '../slices/wishlistSlice';
import { useToggleWishlistApiMutation } from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);
  const [toggleWishlistApi] = useToggleWishlistApiMutation();

  const isWishlisted = userInfo
    ? (userInfo.wishlist || []).includes(product._id)
    : guestWishlist.includes(product._id);

  const { primary, secondary } = resolveProductCardImages(product);

  const discountPercent = calculateDiscountPercent(
    product.mrpPaise,
    product.sellingPricePaise
  );

  // Collect colour swatches from active variants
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
    <article className='group flex h-full flex-col'>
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

        {discountPercent > 0 && (
          <span className='absolute left-2.5 top-2.5 bg-[#171717] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FAF9F6]'>
            -{discountPercent}%
          </span>
        )}

        {totalStock === 0 && (
          <span className='absolute left-2.5 bottom-2.5 border border-[#E5E5E5] bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626]'>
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
          className='absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center border border-[#E5E5E5] bg-white/90 text-[#171717] transition-colors hover:bg-[#171717] hover:text-white'
        >
          <Heart
            className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-[#171717]' : ''}`}
          />
        </button>
      </div>

      <div className='mt-3 flex flex-1 flex-col justify-between gap-2'>
        <div>
          <p className='text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#737373]'>
            {product.attributes?.fit || 'Oversized Fit'}
          </p>

          <Link
            to={`/product/${product.slug || product._id}`}
            className='mt-1 block font-display text-sm sm:text-base font-semibold leading-snug text-[#171717] hover:underline underline-offset-4'
          >
            {product.name}
          </Link>
        </div>

        <div className='space-y-1.5'>
          <div className='flex items-baseline gap-2'>
            <span className='text-sm font-semibold text-[#171717]'>
              {formatINR(product.sellingPricePaise)}
            </span>
            {product.mrpPaise > product.sellingPricePaise && (
              <span className='text-xs text-[#737373] line-through'>
                {formatINR(product.mrpPaise)}
              </span>
            )}
          </div>

          {colors.length > 1 && (
            <div
              className='flex items-center gap-1.5'
              aria-label='Available colours'
            >
              {colors.map(([name, hex]) => (
                <span
                  key={name}
                  title={name}
                  className='h-3 w-3 rounded-full border border-[#171717]/25'
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
