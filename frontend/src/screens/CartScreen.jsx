import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2, Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import CheckoutSteps from '../components/CheckoutSteps';
import { formatINR } from '../utils/currency';
import {
  updateCartItemQty,
  removeFromCart,
} from '../slices/cartSlice';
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
    storeConfig?.shipping?.freeShippingThresholdPaise ?? 99900;
  const remainingForFreeShipping = Math.max(0, freeThreshold - itemsPricePaise);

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
    <div className='mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8'>
      <Meta title='Shopping Bag | SWAGGIN' canonicalPath='/cart' />

      <CheckoutSteps currentStep={1} />

      <h1 className='font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
        Shopping Bag
      </h1>

      {cartItems.length === 0 ? (
        <div className='mt-10 border border-[#E5E5E5] bg-white px-6 py-16 text-center space-y-5'>
          <ShoppingBag className='mx-auto h-10 w-10 text-[#737373]' />
          <div className='space-y-1'>
            <h2 className='font-display text-xl font-semibold text-[#171717]'>
              Your bag is empty
            </h2>
            <p className='text-sm text-[#737373]'>
              Explore Drop 001 oversized tees to add pieces to your bag.
            </p>
          </div>
          <Link
            to='/shop'
            className='inline-flex items-center gap-2 bg-[#171717] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]'
          >
            Shop Drop 001
            <ArrowRight className='h-4 w-4' />
          </Link>
        </div>
      ) : (
        <div className='mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12'>
          {/* Bag Items */}
          <div className='lg:col-span-8 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]'>
            {cartItems.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className='flex gap-4 py-6 sm:gap-6'
              >
                <Link
                  to={`/product/${item.slug || item.productId}`}
                  className='h-32 w-24 shrink-0 overflow-hidden border border-[#E5E5E5] bg-[#F0EEE9]'
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className='h-full w-full object-cover'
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
                      <p className='mt-1 text-xs uppercase tracking-[0.12em] text-[#737373]'>
                        Size: <strong className='text-[#171717]'>{item.size}</strong>
                        {item.colorName && ` · ${item.colorName}`}
                      </p>
                      <p className='mt-1 text-xs text-[#737373]'>
                        Unit: {formatINR(item.unitPricePaise)}
                      </p>
                    </div>

                    <p className='font-display text-base font-bold text-[#171717]'>
                      {formatINR(item.unitPricePaise * item.qty)}
                    </p>
                  </div>

                  <div className='mt-4 flex flex-wrap items-center justify-between gap-3'>
                    <div className='flex items-center gap-2'>
                      <label
                        htmlFor={`qty-${item.productId}-${item.variantId}`}
                        className='text-xs uppercase tracking-wider text-[#737373]'
                      >
                        Qty
                      </label>
                      <select
                        id={`qty-${item.productId}-${item.variantId}`}
                        value={item.qty}
                        onChange={(e) =>
                          dispatch(
                            updateCartItemQty({
                              productId: item.productId,
                              variantId: item.variantId,
                              qty: Number(e.target.value),
                            })
                          )
                        }
                        className='border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#171717]'
                      >
                        {Array.from(
                          { length: Math.min(item.stock || 10, 10) },
                          (_, i) => i + 1
                        ).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className='flex items-center gap-4'>
                      <button
                        type='button'
                        onClick={() => handleMoveToWishlist(item)}
                        className='inline-flex items-center gap-1.5 text-xs text-[#737373] hover:text-[#171717]'
                      >
                        <Heart className='h-3.5 w-3.5' />
                        Move to Wishlist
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
                        className='inline-flex items-center gap-1.5 text-xs text-[#DC2626] hover:opacity-80'
                      >
                        <Trash2 className='h-3.5 w-3.5' />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className='lg:col-span-4'>
            <div className='border border-[#E5E5E5] bg-white p-6 space-y-5'>
              <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
                Order Summary
              </h2>

              {remainingForFreeShipping > 0 ? (
                <div className='border border-[#E5E5E5] bg-[#F0EEE9] p-3 text-xs text-[#171717]'>
                  Add{' '}
                  <strong>{formatINR(remainingForFreeShipping)}</strong> more to
                  unlock complimentary standard shipping.
                </div>
              ) : (
                <div className='border border-[#15803D]/30 bg-[#15803D]/5 p-3 text-xs text-[#15803D]'>
                  Your bag qualifies for complimentary standard shipping.
                </div>
              )}

              <dl className='space-y-3 text-sm'>
                <div className='flex justify-between'>
                  <dt className='text-[#737373]'>
                    Subtotal ({cartItems.reduce((a, c) => a + c.qty, 0)} items)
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

              <p className='text-[11px] text-[#737373]'>
                Inclusive of all taxes. Final totals are verified by the server
                at checkout.
              </p>

              <button
                type='button'
                onClick={checkoutHandler}
                className='w-full bg-[#171717] py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartScreen;
