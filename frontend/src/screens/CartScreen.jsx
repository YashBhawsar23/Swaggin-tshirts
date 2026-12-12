import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Trash2,
  Heart,
  ShoppingBag,
  ArrowRight,
  Minus,
  Plus,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import CheckoutSteps from '../components/CheckoutSteps';
import ProductImage from '../components/ProductImage';
import { resolveProductCardImages } from '../config/imageConfig';
import { formatINR } from '../utils/currency';
import { updateCartItemQty, removeFromCart } from '../slices/cartSlice';
import { toggleGuestWishlistId, setWishlistIds } from '../slices/wishlistSlice';
import { useToggleWishlistApiMutation } from '../slices/usersApiSlice';
import { useGetStoreConfigQuery } from '../slices/storeApiSlice';
import { setCredentials } from '../slices/authSlice';

const CartScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    cartItems,
    itemsPricePaise,
    shippingPricePaise,
    totalPricePaise,
  } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);

  const { data: storeConfig } = useGetStoreConfigQuery();
  const [toggleWishlistApi] = useToggleWishlistApiMutation();

  const freeThreshold =
    storeConfig?.shipping?.freeShippingThresholdPaise ?? 0;
  const remainingForFreeShipping = Math.max(0, freeThreshold - itemsPricePaise);
  const shippingProgress =
    freeThreshold <= 0
      ? 100
      : Math.min(100, Math.round((itemsPricePaise / freeThreshold) * 100));
  const totalCount = cartItems.reduce((a, c) => a + c.qty, 0);

  const handleMoveToWishlist = async (item) => {
    const alreadyWishlisted = userInfo
      ? (userInfo.wishlist || []).includes(item.productId)
      : guestWishlist.includes(item.productId);

    if (!alreadyWishlisted) {
      if (userInfo) {
        try {
          const res = await toggleWishlistApi(item.productId).unwrap();
          dispatch(setCredentials({ ...userInfo, wishlist: res.wishlist }));
          dispatch(setWishlistIds(res.wishlist));
        } catch {
          // ignore
        }
      } else {
        dispatch(toggleGuestWishlistId(item.productId));
      }
    }

    dispatch(
      removeFromCart({
        productId: item.productId,
        variantId: item.variantId,
      })
    );
    toast.success(`Moved ${item.name} to wishlist`);
  };

  const checkoutHandler = () => {
    navigate(userInfo ? '/shipping' : '/login?redirect=/shipping');
  };

  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8'>
      <Meta title='Shopping Bag | SWAGGIN' canonicalPath='/cart' />

      {cartItems.length > 0 && <CheckoutSteps currentStep={1} />}

      <div className='flex items-baseline justify-between border-b border-[#E5E5E5] pb-5'>
        <h1 className='font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
          Shopping Bag
        </h1>
        {cartItems.length > 0 && (
          <span className='text-xs uppercase tracking-[0.14em] text-[#737373]'>
            {totalCount} {totalCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className='mt-8 border border-[#E5E5E5] bg-white px-6 py-20 text-center space-y-5'>
          <div className='mx-auto flex h-12 w-12 items-center justify-center border border-[#E5E5E5] bg-[#FAF9F6]'>
            <ShoppingBag className='h-5 w-5 text-[#171717]' strokeWidth={1.5} />
          </div>
          <div className='space-y-1.5'>
            <h2 className='font-display text-xl font-semibold uppercase tracking-tight text-[#171717]'>
              Your bag is empty
            </h2>
            <p className='text-sm text-[#595959]'>
              Explore Drop 001 oversized tees to add pieces to your bag.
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
        <div className='mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start'>
          {/* Bag Items */}
          <div className='lg:col-span-8 divide-y divide-[#E5E5E5] border-b border-[#E5E5E5]'>
            {cartItems.map((item) => {
              const maxQty = Math.min(item.stock || 10, 10);
              return (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className='flex gap-4 py-6 first:pt-0 sm:gap-6'
                >
                  <Link
                    to={`/product/${item.slug || item.productId}`}
                    className='w-24 sm:w-28 aspect-[2/3] shrink-0 overflow-hidden border border-[#E5E5E5] bg-[#ECE9E2]'
                  >
                    <ProductImage
                      image={
                        item.image && !item.image.endsWith('.svg')
                          ? {
                              src: item.image,
                              alt: item.name,
                              objectPosition: 'center top',
                            }
                          : resolveProductCardImages({
                              slug: item.slug,
                              name: item.name,
                            }).primary
                      }
                      compact
                      fallbackLabel='TEE'
                    />
                  </Link>

                  <div className='flex flex-1 flex-col justify-between'>
                    <div className='flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between'>
                      <div>
                        <Link
                          to={`/product/${item.slug || item.productId}`}
                          className='font-display text-base font-semibold text-[#171717] hover:underline'
                        >
                          {item.name}
                        </Link>
                        <p className='mt-1 text-xs uppercase tracking-[0.12em] text-[#595959]'>
                          Size:{' '}
                          <strong className='text-[#171717]'>
                            {item.size}
                          </strong>
                          {item.colorName && ` · ${item.colorName}`}
                        </p>
                        <p className='mt-1 text-xs text-[#595959]'>
                          Unit: {formatINR(item.unitPricePaise)}
                        </p>
                      </div>

                      <p className='font-display text-base font-bold text-[#171717]'>
                        {formatINR(item.unitPricePaise * item.qty)}
                      </p>
                    </div>

                    <div className='mt-4 flex flex-wrap items-center justify-between gap-4'>
                      <div className='inline-flex items-center border border-[#E5E5E5] bg-white'>
                        <button
                          type='button'
                          disabled={item.qty <= 1}
                          onClick={() =>
                            dispatch(
                              updateCartItemQty({
                                productId: item.productId,
                                variantId: item.variantId,
                                qty: item.qty - 1,
                              })
                            )
                          }
                          aria-label={`Decrease quantity of ${item.name}`}
                          className='flex h-10 w-10 items-center justify-center text-[#171717] hover:bg-[#F0EEE9] disabled:opacity-40'
                        >
                          <Minus className='h-3.5 w-3.5' />
                        </button>
                        <span className='min-w-[32px] text-center text-xs font-semibold text-[#171717]'>
                          {item.qty}
                        </span>
                        <button
                          type='button'
                          disabled={item.qty >= maxQty}
                          onClick={() =>
                            dispatch(
                              updateCartItemQty({
                                productId: item.productId,
                                variantId: item.variantId,
                                qty: item.qty + 1,
                              })
                            )
                          }
                          aria-label={`Increase quantity of ${item.name}`}
                          className='flex h-10 w-10 items-center justify-center text-[#171717] hover:bg-[#F0EEE9] disabled:opacity-40'
                        >
                          <Plus className='h-3.5 w-3.5' />
                        </button>
                      </div>

                      <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
                        <button
                          type='button'
                          onClick={() => handleMoveToWishlist(item)}
                          className='inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap px-1.5 text-xs text-[#595959] hover:text-[#171717]'
                        >
                          <Heart className='h-3.5 w-3.5 shrink-0' />
                          Save for Later
                        </button>
                        <button
                          type='button'
                          onClick={() =>
                            dispatch(
                              removeFromCart({
                                productId: item.productId,
                                variantId: item.variantId,
                              })
                            )
                          }
                          aria-label={`Remove ${item.name} (${item.size}) from bag`}
                          className='inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap px-1.5 text-xs text-[#595959] hover:text-[#B91C1C]'
                        >
                          <Trash2 className='h-3.5 w-3.5 shrink-0' />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className='lg:col-span-4 lg:sticky lg:top-28'>
            <div className='border border-[#E5E5E5] bg-white p-6 space-y-5'>
              <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
                Order Summary
              </h2>

              <div className='space-y-2 border border-[#E5E5E5] bg-[#FAF9F6] p-3.5'>
                <p className='text-xs text-[#171717]'>
                  {remainingForFreeShipping > 0 ? (
                    <>
                      Add{' '}
                      <strong>{formatINR(remainingForFreeShipping)}</strong>{' '}
                      more for complimentary shipping.
                    </>
                  ) : (
                    'Free standard Pan-India shipping applies to your order.'
                  )}
                </p>
                <div className='h-1 w-full bg-[#E5E5E5]'>
                  <div
                    className='h-full bg-[#171717] transition-all duration-300'
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>

              <dl className='space-y-3 text-sm'>
                <div className='flex justify-between'>
                  <dt className='text-[#737373]'>
                    Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'})
                  </dt>
                  <dd className='font-medium text-[#171717]'>
                    {formatINR(itemsPricePaise)}
                  </dd>
                </div>
                <div className='flex justify-between'>
                  <dt className='text-[#737373]'>Estimated Shipping</dt>
                  <dd className='font-medium text-[#171717]'>
                    {shippingPricePaise === 0
                      ? 'FREE'
                      : formatINR(shippingPricePaise)}
                  </dd>
                </div>
                <div className='flex justify-between border-t border-[#E5E5E5] pt-3 text-base font-bold text-[#171717]'>
                  <dt>Estimated Total</dt>
                  <dd>{formatINR(totalPricePaise)}</dd>
                </div>
              </dl>

              <p className='text-[11px] text-[#595959]'>
                Inclusive of all taxes. Final totals are verified by the server
                at checkout.
              </p>

              <button
                type='button'
                onClick={checkoutHandler}
                className='flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#171717] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a]'
              >
                Proceed to Checkout
                <ArrowRight className='h-4 w-4' />
              </button>

              <Link
                to='/shop'
                className='flex min-h-[40px] w-full items-center justify-center text-xs font-medium uppercase tracking-[0.14em] text-[#595959] hover:text-[#171717] underline underline-offset-4'
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartScreen;
