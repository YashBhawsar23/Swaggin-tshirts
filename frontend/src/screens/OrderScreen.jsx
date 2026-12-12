import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import CheckoutSteps from '../components/CheckoutSteps';
import Loader from '../components/Loader';
import Message from '../components/Message';
import ProductImage from '../components/ProductImage';
import { resolveProductCardImages } from '../config/imageConfig';
import { formatINR } from '../utils/currency';
import { sanitizeExternalUrl } from '../utils/security';
import {
  useGetOrderDetailsQuery,
  useGetPaymentConfigQuery,
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
  useRecordRazorpayFailureMutation,
  useCancelOrderMutation,
  useRequestOrderReturnMutation,
  useUpdateOrderFulfilmentMutation,
} from '../slices/ordersApiSlice';

const FULFILMENT_STATUSES = [
  'Pending Payment',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Returned',
  'Refunded',
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const OrderScreen = () => {
  const { id: orderId } = useParams();
  const { userInfo } = useSelector((state) => state.auth);

  const {
    data: order,
    refetch,
    isLoading,
    error,
  } = useGetOrderDetailsQuery(orderId);
  const { data: paymentConfig } = useGetPaymentConfigQuery();

  const [createRazorpayOrder, { isLoading: creatingRzpOrder }] =
    useCreateRazorpayOrderMutation();
  const [verifyRazorpayPayment, { isLoading: verifyingPayment }] =
    useVerifyRazorpayPaymentMutation();
  const [recordFailure] = useRecordRazorpayFailureMutation();
  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation();
  const [requestReturn, { isLoading: requestingReturn }] =
    useRequestOrderReturnMutation();
  const [updateFulfilment, { isLoading: updatingFulfilment }] =
    useUpdateOrderFulfilmentMutation();

  const [returnReason, setReturnReason] = useState('');
  const [adminStatus, setAdminStatus] = useState('');
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');

  const handleRazorpayPay = async () => {
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error('Failed to load Razorpay Checkout SDK.');
      return;
    }

    try {
      const rzpData = await createRazorpayOrder(order._id).unwrap();

      const options = {
        key: rzpData.keyId,
        amount: rzpData.amount,
        currency: 'INR',
        name: 'SWAGGIN',
        description: `Order ${order.orderNumber}`,
        order_id: rzpData.razorpayOrderId,
        prefill: {
          name: order.shippingAddress.fullName,
          email: order.shippingAddress.email,
          contact: order.shippingAddress.phone,
        },
        theme: {
          color: '#171717',
        },
        handler: async function (response) {
          try {
            await verifyRazorpayPayment({
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }).unwrap();
            toast.success('Payment verified and order confirmed');
            refetch();
          } catch (err) {
            toast.error(
              err?.data?.message || 'Payment signature verification failed'
            );
          }
        },
        modal: {
          ondismiss: async function () {
            await recordFailure({
              orderId: order._id,
              reason: 'checkout_dismissed',
            });
            toast.info('Payment cancelled. You can retry anytime.');
            refetch();
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async function (response) {
        await recordFailure({
          orderId: order._id,
          reason: response?.error?.description || 'payment_failed',
        });
        toast.error(
          response?.error?.description || 'Payment failed. Please retry.'
        );
        refetch();
      });
      rzp.open();
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to initiate Razorpay payment');
    }
  };

  const handleCancelOrder = async () => {
    try {
      await cancelOrder({
        orderId: order._id,
        reason: 'Cancelled by customer',
      }).unwrap();
      toast.success('Order cancelled and inventory restored');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to cancel order');
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    try {
      await requestReturn({
        orderId: order._id,
        reason: returnReason,
      }).unwrap();
      toast.success('Return request submitted');
      setReturnReason('');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to submit return request');
    }
  };

  const handleAdminFulfilmentUpdate = async (e) => {
    e.preventDefault();
    try {
      await updateFulfilment({
        orderId: order._id,
        fulfilmentStatus: adminStatus || order.fulfilmentStatus,
        courierName:
          courierName !== ''
            ? courierName
            : order.shippingDetails?.courierName || '',
        trackingNumber:
          trackingNumber !== ''
            ? trackingNumber
            : order.shippingDetails?.trackingNumber || '',
        trackingUrl:
          trackingUrl !== ''
            ? trackingUrl
            : order.shippingDetails?.trackingUrl || '',
      }).unwrap();
      toast.success('Fulfilment updated');
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Unable to update fulfilment');
    }
  };

  if (isLoading) return <Loader label='Loading order...' />;
  if (error || !order) {
    return (
      <div className='mx-auto max-w-3xl px-4 py-12'>
        <Message variant='danger'>
          {error?.data?.message || 'Unable to load order.'}
        </Message>
      </div>
    );
  }

  const canCancel = ['Pending Payment', 'Confirmed', 'Processing'].includes(
    order.fulfilmentStatus
  );

  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8'>
      <Meta title={`Order ${order.orderNumber} | SWAGGIN`} />
      <CheckoutSteps currentStep={5} />

      <div className='flex flex-col gap-2 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
            Order Confirmation
          </p>
          <h1 className='mt-1 font-display text-3xl font-bold uppercase tracking-tight text-[#171717]'>
            {order.orderNumber}
          </h1>
          <p className='mt-1 text-xs text-[#737373]'>
            Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
          </p>
        </div>

        <div className='flex flex-wrap gap-2'>
          <span className='border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#171717]'>
            Fulfilment: {order.fulfilmentStatus}
          </span>
          <span
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${
              order.isPaid
                ? 'bg-[#15803D]/10 text-[#15803D]'
                : 'bg-[#F0EEE9] text-[#171717]'
            }`}
          >
            Payment: {order.paymentStatus}
          </span>
        </div>
      </div>

      <div className='mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12'>
        <div className='lg:col-span-8 space-y-6'>
          {/* Shipping Info */}
          <div className='border border-[#E5E5E5] bg-white p-6 space-y-2'>
            <h2 className='font-display text-base font-bold uppercase tracking-wider text-[#171717]'>
              Shipping Details
            </h2>
            <p className='text-sm font-medium text-[#171717]'>
              {order.shippingAddress.fullName} · {order.shippingAddress.phone}
            </p>
            <p className='text-sm text-[#737373]'>
              {order.shippingAddress.houseFlat},{' '}
              {order.shippingAddress.streetArea}
              {order.shippingAddress.landmark
                ? `, ${order.shippingAddress.landmark}`
                : ''}
              , {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
              {order.shippingAddress.pinCode}, India
            </p>
            {order.shippingDetails?.trackingNumber && (
              <div className='mt-3 border-t border-[#E5E5E5] pt-3 text-xs text-[#171717]'>
                <strong>Courier:</strong>{' '}
                {order.shippingDetails.courierName || 'Assigned'} ·{' '}
                <strong>Tracking #:</strong>{' '}
                {order.shippingDetails.trackingNumber}
                {sanitizeExternalUrl(order.shippingDetails.trackingUrl) && (
                  <>
                    {' '}
                    ·{' '}
                    <a
                      href={sanitizeExternalUrl(
                        order.shippingDetails.trackingUrl
                      )}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='underline'
                    >
                      Track Shipment
                    </a>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Items */}
          <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
            <h2 className='font-display text-base font-bold uppercase tracking-wider text-[#171717]'>
              Order Items
            </h2>
            <div className='divide-y divide-[#E5E5E5]'>
              {order.orderItems.map((item, idx) => (
                <div
                  key={`${item.product}-${item.variantId}-${idx}`}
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
                      to={`/product/${item.slug || item.product}`}
                      className='font-display text-sm font-semibold text-[#171717] hover:underline'
                    >
                      {item.name}
                    </Link>
                    <p className='text-xs text-[#737373]'>
                      Size: {item.size}
                      {item.colorName ? ` · ${item.colorName}` : ''} · SKU:{' '}
                      {item.sku}
                    </p>
                    <p className='text-xs text-[#737373]'>
                      {item.qty} × {formatINR(item.unitPricePaise)}
                    </p>
                  </div>
                  <p className='text-sm font-semibold text-[#171717]'>
                    {formatINR(item.lineTotalPaise)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Cancellation / Return */}
          {canCancel && (
            <div className='border border-[#E5E5E5] bg-white p-6 flex items-center justify-between gap-4'>
              <div>
                <h3 className='font-display text-sm font-bold uppercase tracking-wider text-[#171717]'>
                  Need to cancel?
                </h3>
                <p className='text-xs text-[#737373]'>
                  Unshipped orders can be cancelled immediately.
                </p>
              </div>
              <button
                type='button'
                onClick={handleCancelOrder}
                disabled={cancelling}
                className='border border-[#DC2626] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#DC2626] hover:bg-[#DC2626] hover:text-white'
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            </div>
          )}

          {order.fulfilmentStatus === 'Delivered' && (
            <form
              onSubmit={handleReturnSubmit}
              className='border border-[#E5E5E5] bg-white p-6 space-y-3'
            >
              <h3 className='font-display text-sm font-bold uppercase tracking-wider text-[#171717]'>
                Request Return / Exchange
              </h3>
              <textarea
                required
                rows={2}
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder='Describe size exchange or return reason...'
                className='w-full border border-[#E5E5E5] p-3 text-sm'
              />
              <button
                type='submit'
                disabled={requestingReturn}
                className='bg-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]'
              >
                {requestingReturn ? 'Submitting...' : 'Submit Return Request'}
              </button>
            </form>
          )}
        </div>

        {/* Right: Summary & Razorpay Payment */}
        <div className='lg:col-span-4 space-y-6'>
          <div className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
            <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
              Payment Summary
            </h2>
            <dl className='space-y-3 text-sm'>
              <div className='flex justify-between'>
                <dt className='text-[#737373]'>Items</dt>
                <dd>{formatINR(order.itemsPricePaise)}</dd>
              </div>
              <div className='flex justify-between'>
                <dt className='text-[#737373]'>Shipping</dt>
                <dd>
                  {order.shippingPricePaise === 0
                    ? 'FREE'
                    : formatINR(order.shippingPricePaise)}
                </dd>
              </div>
              {order.codFeePaise > 0 && (
                <div className='flex justify-between'>
                  <dt className='text-[#737373]'>COD Fee</dt>
                  <dd>{formatINR(order.codFeePaise)}</dd>
                </div>
              )}
              <div className='flex justify-between border-t border-[#E5E5E5] pt-3 text-base font-bold text-[#171717]'>
                <dt>Total (INR)</dt>
                <dd>{formatINR(order.totalPricePaise)}</dd>
              </div>
            </dl>

            {order.isPaid ? (
              <Message variant='success'>
                Paid on {new Date(order.paidAt).toLocaleString('en-IN')}
                {order.paymentResult?.razorpayPaymentId && (
                  <div className='mt-1 text-xs'>
                    Ref: {order.paymentResult.razorpayPaymentId}
                  </div>
                )}
              </Message>
            ) : (
              order.paymentMethod === 'Razorpay' &&
              order.fulfilmentStatus !== 'Cancelled' && (
                <div className='space-y-3 pt-2'>
                  {order.paymentStatus === 'Failed' && (
                    <Message variant='danger'>
                      Previous payment attempt was cancelled or failed. You can
                      retry below.
                    </Message>
                  )}

                  {paymentConfig?.razorpayConfigured ? (
                    <button
                      type='button'
                      onClick={handleRazorpayPay}
                      disabled={creatingRzpOrder || verifyingPayment}
                      className='w-full bg-[#C6F432] py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#171717] border border-[#171717] hover:opacity-90 disabled:opacity-50'
                    >
                      {creatingRzpOrder || verifyingPayment
                        ? 'Processing...'
                        : `Pay ${formatINR(order.totalPricePaise)} via Razorpay`}
                    </button>
                  ) : (
                    <Message variant='warning'>
                      Razorpay test credentials (<code>RAZORPAY_KEY_ID</code>{' '}
                      and <code>RAZORPAY_KEY_SECRET</code>) are not configured in{' '}
                      <code>.env</code>. Payment gateway checkout is disabled
                      until credentials are provided.
                    </Message>
                  )}
                </div>
              )
            )}
          </div>

          {userInfo?.isAdmin && (
            <form
              onSubmit={handleAdminFulfilmentUpdate}
              className='border border-[#E5E5E5] bg-white p-6 space-y-3'
            >
              <h3 className='font-display text-sm font-bold uppercase tracking-wider text-[#171717]'>
                Admin Fulfilment Controls
              </h3>
              <select
                value={adminStatus || order.fulfilmentStatus}
                onChange={(e) => setAdminStatus(e.target.value)}
                className='w-full border border-[#E5E5E5] bg-white px-3 py-2 text-sm'
              >
                {FULFILMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type='text'
                placeholder={
                  order.shippingDetails?.courierName || 'Courier name (e.g. Delhivery)'
                }
                value={courierName}
                onChange={(e) => setCourierName(e.target.value)}
                className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
              />
              <input
                type='text'
                placeholder={
                  order.shippingDetails?.trackingNumber || 'AWB / Tracking number'
                }
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
              />
              <input
                type='url'
                placeholder={
                  order.shippingDetails?.trackingUrl || 'Tracking URL (optional)'
                }
                value={trackingUrl}
                onChange={(e) => setTrackingUrl(e.target.value)}
                className='w-full border border-[#E5E5E5] px-3 py-2 text-sm'
              />
              <button
                type='submit'
                disabled={updatingFulfilment}
                className='w-full bg-[#171717] py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]'
              >
                {updatingFulfilment ? 'Updating...' : 'Update Fulfilment'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderScreen;
