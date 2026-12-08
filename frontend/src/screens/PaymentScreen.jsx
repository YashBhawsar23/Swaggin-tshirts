import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Meta from '../components/Meta';
import FormContainer from '../components/FormContainer';
import CheckoutSteps from '../components/CheckoutSteps';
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
    <div className='mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8'>
      <Meta title='Payment Method | SWAGGIN' canonicalPath='/payment' />
      <CheckoutSteps currentStep={3} />

      <FormContainer maxWidth='max-w-lg'>
        <h1 className='font-display text-2xl font-bold uppercase tracking-tight text-[#171717]'>
          Payment Method
        </h1>
        <p className='mt-1 text-xs text-[#737373]'>
          All transactions are processed in Indian Rupees (INR).
        </p>

        <form onSubmit={submitHandler} className='mt-6 space-y-4'>
          <label className='flex items-start gap-3 border border-[#171717] bg-[#FAF9F6] p-4 cursor-pointer'>
            <input
              type='radio'
              name='paymentMethod'
              value='Razorpay'
              checked={selectedMethod === 'Razorpay'}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className='mt-1 h-4 w-4 accent-[#171717]'
            />
            <div>
              <p className='text-sm font-semibold text-[#171717]'>
                Razorpay (UPI, Credit/Debit Cards, Net Banking, Wallets)
              </p>
              <p className='mt-1 text-xs text-[#737373]'>
                Pay securely with GPay, PhonePe, Paytm, Visa, Mastercard,
                RuPay, or Net Banking.
              </p>
            </div>
          </label>

          {codEnabled && (
            <label className='flex items-start gap-3 border border-[#E5E5E5] bg-white p-4 cursor-pointer'>
              <input
                type='radio'
                name='paymentMethod'
                value='COD'
                checked={selectedMethod === 'COD'}
                onChange={(e) => setSelectedMethod(e.target.value)}
                className='mt-1 h-4 w-4 accent-[#171717]'
              />
              <div>
                <p className='text-sm font-semibold text-[#171717]'>
                  Cash on Delivery (COD)
                </p>
                <p className='mt-1 text-xs text-[#737373]'>
                  Pay in cash/UPI upon doorstep delivery.
                </p>
              </div>
            </label>
          )}

          <button
            type='submit'
            className='w-full bg-[#171717] py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
          >
            Review Order
          </button>
        </form>
      </FormContainer>
    </div>
  );
};

export default PaymentScreen;
