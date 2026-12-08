import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import CheckoutSteps from '../components/CheckoutSteps';
import CheckoutSummarySidebar from '../components/CheckoutSummarySidebar';
import { INDIAN_STATES_AND_UTS } from '../constants';
import { saveShippingAddress } from '../slices/cartSlice';
import { useAddAddressMutation } from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';

const ShippingScreen = () => {
  const { shippingAddress } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);
  const savedAddresses = userInfo?.addresses || [];
  const defaultAddr =
    savedAddresses.find((a) => a.isDefault) || savedAddresses[0] || {};

  const [fullName, setFullName] = useState(
    shippingAddress.fullName || defaultAddr.fullName || userInfo?.name || ''
  );
  const [phone, setPhone] = useState(
    shippingAddress.phone || defaultAddr.phone || userInfo?.phone || ''
  );
  const [email, setEmail] = useState(
    shippingAddress.email || defaultAddr.email || userInfo?.email || ''
  );
  const [houseFlat, setHouseFlat] = useState(
    shippingAddress.houseFlat || defaultAddr.houseFlat || ''
  );
  const [streetArea, setStreetArea] = useState(
    shippingAddress.streetArea || defaultAddr.streetArea || ''
  );
  const [landmark, setLandmark] = useState(
    shippingAddress.landmark || defaultAddr.landmark || ''
  );
  const [city, setCity] = useState(
    shippingAddress.city || defaultAddr.city || ''
  );
  const [stateName, setStateName] = useState(
    shippingAddress.state || defaultAddr.state || 'Maharashtra'
  );
  const [pinCode, setPinCode] = useState(
    shippingAddress.pinCode || defaultAddr.pinCode || ''
  );
  const [saveToProfile, setSaveToProfile] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [addAddress] = useAddAddressMutation();

  const applySavedAddress = (addr) => {
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setEmail(addr.email);
    setHouseFlat(addr.houseFlat);
    setStreetArea(addr.streetArea);
    setLandmark(addr.landmark || '');
    setCity(addr.city);
    setStateName(addr.state);
    setPinCode(addr.pinCode);
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      toast.error(
        'Enter a valid 10-digit Indian mobile number starting with 6-9'
      );
      return;
    }
    if (!/^[1-9]\d{5}$/.test(pinCode.trim())) {
      toast.error('Enter a valid 6-digit Indian PIN code');
      return;
    }

    const payload = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      houseFlat: houseFlat.trim(),
      streetArea: streetArea.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state: stateName,
      pinCode: pinCode.trim(),
      country: 'India',
    };

    if (saveToProfile && userInfo) {
      try {
        const updated = await addAddress(payload).unwrap();
        dispatch(setCredentials({ ...userInfo, addresses: updated }));
      } catch {
        // Proceed with checkout even if saving profile address fails
      }
    }

    dispatch(saveShippingAddress(payload));
    navigate('/payment');
  };

  const inputClass =
    'mt-1 h-10 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none';

  return (
    <div className='mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8'>
      <Meta title='Shipping Address | SWAGGIN' canonicalPath='/shipping' />
      <CheckoutSteps currentStep={2} />

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start'>
        <div className='lg:col-span-8 border border-[#E5E5E5] bg-white p-6 sm:p-8'>
          <h1 className='font-display text-2xl font-bold uppercase tracking-tight text-[#171717]'>
            Indian Shipping Address
          </h1>
          <p className='mt-1 text-xs text-[#737373]'>
            Deliveries are currently fulfilled within India only.
          </p>

          {savedAddresses.length > 0 && (
            <div className='mt-5 space-y-2'>
              <p className='text-xs font-semibold uppercase tracking-wider text-[#737373]'>
                Saved Addresses
              </p>
              <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
                {savedAddresses.map((addr) => (
                  <button
                    key={addr._id}
                    type='button'
                    onClick={() => applySavedAddress(addr)}
                    className='border border-[#E5E5E5] bg-[#FAF9F6] p-3 text-left text-xs transition-colors hover:border-[#171717]'
                  >
                    <p className='font-semibold text-[#171717]'>
                      {addr.fullName}
                    </p>
                    <p className='text-[#737373] truncate'>
                      {addr.houseFlat}, {addr.streetArea}
                    </p>
                    <p className='text-[#737373]'>
                      {addr.city}, {addr.state} — {addr.pinCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={submitHandler} className='mt-6 space-y-3.5'>
            <div className='grid grid-cols-1 gap-3.5 sm:grid-cols-3'>
              <div className='sm:col-span-1'>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  Full Name
                </label>
                <input
                  type='text'
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  Mobile (10 digits)
                </label>
                <input
                  type='tel'
                  required
                  pattern='[6-9][0-9]{9}'
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder='9876543210'
                  className={inputClass}
                />
              </div>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  Email Address
                </label>
                <input
                  type='email'
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className='grid grid-cols-1 gap-3.5 sm:grid-cols-2'>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  House / Flat / Building No.
                </label>
                <input
                  type='text'
                  required
                  value={houseFlat}
                  onChange={(e) => setHouseFlat(e.target.value)}
                  placeholder='Flat 402, Sea View Residency'
                  className={inputClass}
                />
              </div>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  Street / Area / Locality
                </label>
                <input
                  type='text'
                  required
                  value={streetArea}
                  onChange={(e) => setStreetArea(e.target.value)}
                  placeholder='Linking Road, Bandra West'
                  className={inputClass}
                />
              </div>
            </div>

            <div className='grid grid-cols-1 gap-3.5 sm:grid-cols-2'>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  Landmark (Optional)
                </label>
                <input
                  type='text'
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder='Near National College'
                  className={inputClass}
                />
              </div>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  City
                </label>
                <input
                  type='text'
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder='Mumbai'
                  className={inputClass}
                />
              </div>
            </div>

            <div className='grid grid-cols-1 gap-3.5 sm:grid-cols-3'>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  State / UT
                </label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className={inputClass}
                >
                  {INDIAN_STATES_AND_UTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  PIN Code (6 digits)
                </label>
                <input
                  type='text'
                  required
                  pattern='[1-9][0-9]{5}'
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder='400050'
                  className={inputClass}
                />
              </div>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  Country
                </label>
                <input
                  type='text'
                  value='India'
                  readOnly
                  className='mt-1 h-10 w-full border border-[#E5E5E5] bg-[#F0EEE9] px-3 text-sm text-[#737373]'
                />
              </div>
            </div>

            <p className='text-[11px] text-[#737373]'>
              Note: PIN code validation checks 6-digit Indian postal format only
              and does not guarantee courier serviceability for all remote
              zones.
            </p>

            {userInfo && (
              <label className='inline-flex items-center gap-2 text-xs text-[#171717] cursor-pointer'>
                <input
                  type='checkbox'
                  checked={saveToProfile}
                  onChange={(e) => setSaveToProfile(e.target.checked)}
                  className='h-4 w-4 accent-[#171717]'
                />
                <span>Save this address to my account for future orders</span>
              </label>
            )}

            <button
              type='submit'
              className='mt-2 flex h-12 w-full items-center justify-center gap-2 bg-[#171717] text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a]'
            >
              Continue to Payment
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

export default ShippingScreen;
