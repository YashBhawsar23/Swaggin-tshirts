import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import CheckoutSteps from '../components/CheckoutSteps';
import Message from '../components/Message';
import ProductImage from '../components/ProductImage';
import { resolveProductCardImages } from '../config/imageConfig';
import { formatINR } from '../utils/currency';
import { useCreateOrderMutation } from '../slices/ordersApiSlice';
import { clearCartItems } from '../slices/cartSlice';

const PlaceOrderScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);

  const [createOrder, { isLoading, error }] = useCreateOrderMutation();

  useEffect(() => {
    if (!cart.shippingAddress?.pinCode) {
      navigate('/shipping');
    } else if (!cart.paymentMethod) {
      navigate('/payment');
    }
  }, [cart.paymentMethod, cart.shippingAddress, navigate]);

  const placeOrderHandler = async () => {
    try {
      const res = await createOrder({
        orderItems: cart.cartItems.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          qty: item.qty,
        })),
        shippingAddress: cart.shippingAddress,
        paymentMethod: cart.paymentMethod,
      }).unwrap();

      dispatch(clearCartItems());
      navigate(`/order/${res._id}`);
    } catch (err) {
      toast.error(err?.data?.message || err.error || 'Could not place order');
    }
  };

  const addr = cart.shippingAddress || {};

  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8'>
      <Meta title='Review Order | SWAGGIN' canonicalPath='/placeorder' />
      <CheckoutSteps currentStep={4} />

      <h1 className='font-display text-3xl font-bold uppercase tracking-tight text-[#171717]'>
        Review &amp; Place Order
      </h1>

      <div className='mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12'>
        <div className='lg:col-span-8 space-y-6'>
          <div className='border border-[#E5E5E5] bg-white p-6 space-y-2'>
            <div className='flex items-center justify-between'>
              <h2 className='font-display text-base font-bold uppercase tracking-wider text-[#171717]'>
                Shipping Address
              </h2>
              <Link to='/shipping' className='text-xs underline text-[#171717]'>
                Edit
              </Link>
            </div>
            <p className='text-sm text-[#171717] font-medium'>
              {addr.fullName} · {addr.phone}
            </p>
            <p className='text-sm text-[#737373]'>
              {addr.houseFlat}, {addr.streetArea}
              {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city},{' '}
              {addr.state} — {addr.pinCode}, India
            </p>
          </div>

          <div className='border border-[#E5E5E5] bg-white p-6 space-y-2'>
            <div className='flex items-center justify-between'>
              <h2 className='font-display text-base font-bold uppercase tracking-wider text-[#171717]'>
                Payment Method
              </h2>
              <Link to='/payment' className='text-xs underline text-[#171717]'>
                Edit
              </Link>
            </div>
            <p className='text-sm text-[#737373]'>{cart.paymentMethod}</p>
          </div>

          <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
            <h2 className='font-display text-base font-bold uppercase tracking-wider text-[#171717]'>
              Order Items ({cart.cartItems.length})
            </h2>
            {cart.cartItems.length === 0 ? (
              <div className='space-y-3'>
                <Message>Your shopping bag is empty.</Message>
                <Link
                  to='/shop'
                  className='inline-flex min-h-[44px] items-center justify-center bg-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
                >
                  Explore Drop 001
                </Link>
              </div>
            ) : (
              <div className='divide-y divide-[#E5E5E5]'>
                {cart.cartItems.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className='flex items-center gap-4 py-4'
                  >
                    <div className='w-16 aspect-[2/3] shrink-0 overflow-hidden border border-[#E5E5E5] bg-[#ECE9E2]'>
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
                    </div>
                    <div className='flex-1'>
                      <Link
                        to={`/product/${item.slug || item.productId}`}
                        className='font-display text-sm font-semibold text-[#171717] hover:underline'
                      >
                        {item.name}
                      </Link>
                      <p className='text-xs text-[#737373]'>
                        Size: {item.size}
                        {item.colorName ? ` · ${item.colorName}` : ''} · Qty:{' '}
                        {item.qty}
                      </p>
                    </div>
                    <p className='text-sm font-semibold text-[#171717]'>
                      {formatINR(item.unitPricePaise * item.qty)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className='lg:col-span-4'>
          <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
            <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
              Order Summary
            </h2>
            <dl className='space-y-3 text-sm'>
              <div className='flex justify-between'>
                <dt className='text-[#737373]'>Items Subtotal</dt>
                <dd className='font-medium text-[#171717]'>
                  {formatINR(cart.itemsPricePaise)}
                </dd>
              </div>
              <div className='flex justify-between'>
                <dt className='text-[#737373]'>Shipping</dt>
                <dd className='font-medium text-[#171717]'>
                  {cart.shippingPricePaise === 0
                    ? 'FREE'
                    : formatINR(cart.shippingPricePaise)}
                </dd>
              </div>
              {cart.codFeePaise > 0 && (
                <div className='flex justify-between'>
                  <dt className='text-[#737373]'>COD Fee</dt>
                  <dd className='font-medium text-[#171717]'>
                    {formatINR(cart.codFeePaise)}
                  </dd>
                </div>
              )}
              <div className='flex justify-between border-t border-[#E5E5E5] pt-3 text-base font-bold text-[#171717]'>
                <dt>Total (INR)</dt>
                <dd>{formatINR(cart.totalPricePaise)}</dd>
              </div>
            </dl>

            <p className='text-[11px] text-[#737373]'>
              Inclusive of all applicable taxes.
            </p>

            {error && (
              <Message variant='danger'>
                {error?.data?.message || 'Error creating order'}
              </Message>
            )}

            <button
              type='button'
              disabled={cart.cartItems.length === 0 || isLoading}
              onClick={placeOrderHandler}
              className='w-full bg-[#171717] py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] hover:bg-[#2a2a2a] disabled:opacity-50'
            >
              {isLoading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrderScreen;
