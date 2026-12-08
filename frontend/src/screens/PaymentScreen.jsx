import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import Meta from '../components/Meta';
import CheckoutSteps from '../components/CheckoutSteps';
import CheckoutSummarySidebar from '../components/CheckoutSummarySidebar';
import { savePaymentMethod } from '../slices/cartSlice';
import { useGetStoreConfigQuery } from '../slices/storeApiSlice';

const PaymentScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { shippingAddress, paymentMethod } = useSelector((state) => state.cart);
  const { data: storeConfig } = useGetStoreConfigQuery();

  const codEnabled = Boolean(storeConfig?.payments?.codEnabled);
  const [selectedMethod, setSelectedMethod] = useState(
    paymentMethod === 'COD' && codEnabled ? 'COD' : 'Razorpay'
  );

  useEffect(() => {
    if (!shippingAddress?.pinCode) {
      navigate('/shipping');
    }
  }, [shippingAddress, navigate]);

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(selectedMethod));
    navigate('/placeorder');
  };

  return (
    <div className='mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8'>
      <Meta title='Payment Method | SWAGGIN' canonicalPath='/payment' />
      <CheckoutSteps currentStep={3} />

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start'>
        <div className='lg:col-span-8 border border-[#E5E5E5] bg-white p-6 sm:p-8'>
          <h1 className='font-display text-2xl font-bold uppercase tracking-tight text-[#171717]'>
            Payment Method
          </h1>
          <p className='mt-1 text-xs text-[#737373]'>
            All transactions are processed securely in Indian Rupees (INR).
          </p>

          <form onSubmit={submitHandler} className='mt-6 space-y-4'>
            <label className='flex items-start gap-3.5 border border-[#171717] bg-[#FAF9F6] p-5 cursor-pointer'>
              <input
                type='radio'
                name='paymentMethod'
                value='Razorpay'
                checked={selectedMethod === 'Razorpay'}
                onChange={(e) => setSelectedMethod(e.target.value)}
                className='mt-1 h-4 w-4 accent-[#171717]'
              />
              <div className='space-y-1.5'>
                <div className='flex flex-wrap items-center gap-2'>
                  <p className='text-sm font-semibold text-[#171717]'>
                    Razorpay Checkout
                  </p>
                  <span className='border border-[#E5E5E5] bg-white px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#171717]'>
                    UPI · Cards · NetBanking
                  </span>
                </div>
                <p className='text-xs text-[#737373] leading-relaxed'>
                  Pay securely with GPay, PhonePe, Paytm, Visa, Mastercard,
                  RuPay, or Net Banking.
                </p>
              </div>
            </label>

            {codEnabled && (
              <label className='flex items-start gap-3.5 border border-[#E5E5E5] bg-white p-5 cursor-pointer hover:border-[#171717]'>
                <input
                  type='radio'
                  name='paymentMethod'
                  value='COD'
                  checked={selectedMethod === 'COD'}
                  onChange={(e) => setSelectedMethod(e.target.value)}
                  className='mt-1 h-4 w-4 accent-[#171717]'
                />
                <div className='space-y-1'>
                  <p className='text-sm font-semibold text-[#171717]'>
                    Cash on Delivery (COD)
                  </p>
                  <p className='text-xs text-[#737373]'>
                    Pay in cash or UPI upon doorstep delivery.
                  </p>
                </div>
              </label>
            )}

            <div className='flex items-center gap-2 pt-1 text-xs text-[#737373]'>
              <ShieldCheck className='h-4 w-4 text-[#171717] shrink-0' />
              <span>
                Your payment details are encrypted and verified server-side.
              </span>
            </div>

            <button
              type='submit'
              className='flex h-12 w-full items-center justify-center gap-2 bg-[#171717] text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a]'
            >
              Review Order
              <ArrowRight className='h-4 w-4' />
            </button>
          </form>
        </div>

        <div className='lg:col-span-4'>
          <CheckoutSummarySidebar />
        </div>
      </div>
    </div>
  );
};

export default PaymentScreen;
