import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import { toast } from 'react-toastify';
import ProductCardImage from './ProductCardImage';
import { resolveProductCardImages } from '../config/imageConfig';
import { formatINR, calculateDiscountPercent } from '../utils/currency';
import { toggleGuestWishlistId, setWishlistIds } from '../slices/wishlistSlice';
import { addToCart } from '../slices/cartSlice';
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

  const availableVariants = (product.variants || []).filter(
    (v) => v.isActive && v.stock > 0
  );

  const totalStock = (product.variants || [])
    .filter((v) => v.isActive)
    .reduce((sum, v) => sum + (v.stock || 0), 0);

  const handleQuickAdd = (e, variant) => {
    e.preventDefault();
    e.stopPropagation();
    if (!variant || variant.stock < 1) return;
    dispatch(
      addToCart({
        productId: product._id,
        variantId: variant._id,
        sku: variant.sku,
        slug: product.slug,
        name: product.name,
        image: primary?.src || '',
        size: variant.size,
        sizeSystem: variant.sizeSystem || 'APPAREL',
        colorName: variant.colorName || '',
        colorHex: variant.colorHex || '#171717',
        unitPricePaise:
          variant.priceOverridePaise ?? product.sellingPricePaise ?? 0,
        stock: variant.stock,
        qty: 1,
      })
    );
    toast.success(`Added to bag — ${product.name} (${variant.size})`);
  };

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
      <div className='relative overflow-hidden bg-[#F0EEE9]'>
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
          <span className='absolute left-2.5 top-2.5 border border-[#E5E5E5] bg-[#FAF9F6]/90 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#171717]'>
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

        {/* Discreet Desktop Quick-Add Size Bar (only active in-stock sizes) */}
        {availableVariants.length > 0 && (
          <div className='pointer-events-none absolute inset-x-0 bottom-0 hidden border-t border-[#E5E5E5] bg-[#FAF9F6]/95 px-2 py-2 opacity-0 translate-y-1 transition-all duration-200 md:block md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100 md:group-focus-within:translate-y-0'>
            <div className='flex items-center justify-between gap-1'>
              <span className='text-[9px] font-semibold uppercase tracking-[0.14em] text-[#737373] shrink-0 pr-1'>
                Quick Add
              </span>
              <div className='flex flex-wrap justify-end gap-1'>
                {availableVariants.map((variant) => (
                  <button
                    key={variant._id}
                    type='button'
                    onClick={(e) => handleQuickAdd(e, variant)}
                    aria-label={`Quick add ${product.name} size ${variant.size}`}
                    className='min-w-[26px] border border-[#D4D4D4] bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#171717] hover:text-[#FAF9F6]'
                  >
                    {variant.size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className='mt-3 flex flex-1 flex-col justify-between gap-2'>
        <div>
          <p className='text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#737373]'>
            {product.attributes?.fit || 'Oversized Fit'}
          </p>

          <Link
            to={`/product/${product.slug || product._id}`}
            className='mt-1 block min-h-[2.5rem] font-display text-sm sm:text-[15px] font-semibold leading-snug text-[#171717] hover:underline underline-offset-4'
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
