import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2, Plus, MapPin, Package, Heart, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import Loader from '../components/Loader';
import Message from '../components/Message';
import { INDIAN_STATES_AND_UTS } from '../constants';
import { formatINR } from '../utils/currency';
import {
  useGetProfileQuery,
  useProfileMutation,
  useAddAddressMutation,
  useDeleteAddressMutation,
} from '../slices/usersApiSlice';
import { useGetMyOrdersQuery } from '../slices/ordersApiSlice';
import { setCredentials } from '../slices/authSlice';

const emptyAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  email: '',
  houseFlat: '',
  streetArea: '',
  landmark: '',
  city: '',
  state: 'Maharashtra',
  pinCode: '',
  country: 'India',
  isDefault: false,
};

const ProfileScreen = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: profileData } = useGetProfileQuery();
  const { data: orders, isLoading: loadingOrders, error: ordersError } =
    useGetMyOrdersQuery();

  const [updateProfile, { isLoading: updatingProfile }] = useProfileMutation();
  const [addAddress, { isLoading: addingAddress }] = useAddAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();

  const [name, setName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [phone, setPhone] = useState(userInfo?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addressForm, setAddressForm] = useState({
    ...emptyAddress,
    fullName: userInfo?.name || '',
    email: userInfo?.email || '',
  });

  useEffect(() => {
    if (profileData) {
      setName(profileData.name || '');
      setEmail(profileData.email || '');
      setPhone(profileData.phone || '');
      dispatch(setCredentials(profileData));
    }
  }, [profileData, dispatch]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    try {
      const res = await updateProfile({
        name,
        email,
        phone,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      }).unwrap();
      dispatch(setCredentials(res));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update profile');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const updatedAddresses = await addAddress(addressForm).unwrap();
      dispatch(setCredentials({ ...userInfo, addresses: updatedAddresses }));
      setShowAddrForm(false);
      setAddressForm({
        ...emptyAddress,
        fullName: name,
        email,
      });
      toast.success('Address saved');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const updatedAddresses = await deleteAddress(addressId).unwrap();
      dispatch(setCredentials({ ...userInfo, addresses: updatedAddresses }));
      toast.success('Address removed');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to remove address');
    }
  };

  const addresses = profileData?.addresses || userInfo?.addresses || [];

  return (
    <div className='mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10'>
      <Meta title='My Account | SWAGGIN' canonicalPath='/profile' />

      <div className='border-b border-[#E5E5E5] pb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
            Account
          </p>
          <h1 className='mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#171717]'>
            Welcome, {userInfo?.name}
          </h1>
        </div>
        <Link
          to='/wishlist'
          className='inline-flex items-center justify-center gap-2 border border-[#171717] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] transition-colors hover:bg-[#171717] hover:text-[#FAF9F6]'
        >
          <Heart className='h-3.5 w-3.5' />
          Saved Wishlist
        </Link>
      </div>

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start'>
        {/* Left Column: Personal Details & Saved Addresses */}
        <div className='lg:col-span-5 space-y-6'>
          <section className='border border-[#E5E5E5] bg-white p-6'>
            <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
              Personal Details &amp; Password
            </h2>
            <form onSubmit={handleProfileSubmit} className='mt-5 space-y-3.5'>
              <div>
                <label className='block text-xs font-medium uppercase tracking-wider text-[#737373]'>
                  Full Name
                </label>
                <input
                  type='text'
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className='mt-1 h-10 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
                />
              </div>
              <div>
                <label
                  htmlFor='profile-email'
                  className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
                >
                  Email
                </label>
                <input
                  id='profile-email'
                  type='email'
                  required
                  autoComplete='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className='mt-1 h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
                />
              </div>
              <div>
                <label
                  htmlFor='profile-phone'
                  className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
                >
                  Mobile Number
                </label>
                <input
                  id='profile-phone'
                  type='tel'
                  autoComplete='tel'
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  pattern='[6-9][0-9]{9}'
                  placeholder='10-digit mobile'
                  className='mt-1 h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
                />
              </div>

              <div className='border-t border-[#E5E5E5] pt-4 space-y-3'>
                <p className='text-xs font-semibold uppercase tracking-wider text-[#595959]'>
                  Change Password (Optional)
                </p>
                <input
                  id='profile-current-password'
                  aria-label='Current password'
                  type='password'
                  autoComplete='current-password'
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder='Current password'
                  className='h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
                />
                <input
                  id='profile-new-password'
                  aria-label='New password'
                  type='password'
                  autoComplete='new-password'
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder='New password (min 8 chars, letter + number)'
                  className='h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
                />
                <input
                  id='profile-confirm-password'
                  aria-label='Confirm new password'
                  type='password'
                  autoComplete='new-password'
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder='Confirm new password'
                  className='h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
                />
              </div>

              <button
                type='submit'
                disabled={updatingProfile}
                className='h-11 w-full bg-[#171717] text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#2a2a2a] disabled:opacity-50'
              >
                {updatingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Order History + Saved Addresses */}
        <div className='lg:col-span-7 space-y-6'>
          <section className='border border-[#E5E5E5] bg-white p-6'>
            <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
              Order History
            </h2>

            {loadingOrders ? (
              <Loader label='Loading orders...' />
            ) : ordersError ? (
              <Message variant='danger' className='mt-4'>
                {ordersError?.data?.message || 'Unable to load orders'}
              </Message>
            ) : !orders || orders.length === 0 ? (
              <div className='py-12 text-center space-y-4'>
                <Package className='mx-auto h-8 w-8 text-[#737373]' strokeWidth={1.5} />
                <p className='text-sm text-[#737373]'>
                  You have not placed any orders yet.
                </p>
                <Link
                  to='/shop'
                  className='inline-flex items-center gap-2 bg-[#171717] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]'
                >
                  Start Shopping
                  <ArrowRight className='h-3.5 w-3.5' />
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile stacked order cards (no clipped horizontal table) */}
                <div className='mt-4 space-y-3 md:hidden'>
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className='border border-[#E5E5E5] bg-[#FAF9F6] p-4 space-y-2'
                    >
                      <div className='flex items-center justify-between'>
                        <span className='font-display text-sm font-bold text-[#171717]'>
                          {order.orderNumber}
                        </span>
                        <span className='text-xs text-[#737373]'>
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div className='flex items-center justify-between text-xs'>
                        <span className='font-semibold text-[#171717]'>
                          {formatINR(order.totalPricePaise)}
                        </span>
                        <span className='text-[#737373]'>
                          {order.paymentStatus} · {order.fulfilmentStatus}
                        </span>
                      </div>
                      <Link
                        to={`/order/${order._id}`}
                        className='inline-flex items-center gap-1 pt-1 text-xs font-semibold uppercase tracking-wider text-[#171717] underline'
                      >
                        View Order Details
                        <ArrowRight className='h-3 w-3' />
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Desktop table */}
                <div className='mt-5 hidden md:block overflow-x-auto'>
                  <table className='w-full text-left text-sm'>
                    <thead className='border-b border-[#E5E5E5] text-xs uppercase tracking-wider text-[#737373]'>
                      <tr>
                        <th className='py-3 pr-4 font-medium'>Order</th>
                        <th className='py-3 pr-4 font-medium'>Date</th>
                        <th className='py-3 pr-4 font-medium'>Total</th>
                        <th className='py-3 pr-4 font-medium'>Payment</th>
                        <th className='py-3 pr-4 font-medium'>Status</th>
                        <th className='py-3 font-medium'></th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-[#E5E5E5]'>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td className='py-3.5 pr-4 font-semibold text-[#171717]'>
                            {order.orderNumber}
                          </td>
                          <td className='py-3.5 pr-4 text-xs text-[#737373]'>
                            {new Date(order.createdAt).toLocaleDateString('en-IN')}
                          </td>
                          <td className='py-3.5 pr-4 font-medium text-[#171717]'>
                            {formatINR(order.totalPricePaise)}
                          </td>
                          <td className='py-3.5 pr-4 text-xs'>
                            <span
                              className={`px-2 py-0.5 font-medium ${
                                order.isPaid
                                  ? 'bg-[#15803D]/10 text-[#15803D]'
                                  : 'bg-[#F0EEE9] text-[#737373]'
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                          </td>
                          <td className='py-3.5 pr-4 text-xs text-[#171717]'>
                            {order.fulfilmentStatus}
                          </td>
                          <td className='py-3.5 text-right'>
                            <Link
                              to={`/order/${order._id}`}
                              className='text-xs font-semibold uppercase tracking-wider text-[#171717] underline'
                            >
                              Details
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <section className='border border-[#E5E5E5] bg-white p-6 space-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='font-display text-lg font-bold uppercase tracking-tight text-[#171717]'>
                Saved Addresses
              </h2>
              <button
                type='button'
                onClick={() => setShowAddrForm((v) => !v)}
                className='inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#171717] underline'
              >
                <Plus className='h-3.5 w-3.5' />
                {showAddrForm ? 'Cancel' : 'Add'}
              </button>
            </div>

            {showAddrForm && (
              <form
                onSubmit={handleAddAddress}
                className='border border-[#E5E5E5] bg-[#FAF9F6] p-4 space-y-3'
              >
                <input
                  type='text'
                  required
                  placeholder='Full name'
                  value={addressForm.fullName}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, fullName: e.target.value })
                  }
                  className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                />
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
                  <input
                    type='tel'
                    required
                    pattern='[6-9][0-9]{9}'
                    placeholder='10-digit mobile'
                    value={addressForm.phone}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, phone: e.target.value })
                    }
                    className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                  />
                  <input
                    type='email'
                    required
                    placeholder='Email'
                    value={addressForm.email}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, email: e.target.value })
                    }
                    className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                  />
                </div>
                <input
                  type='text'
                  required
                  placeholder='House / Flat No.'
                  value={addressForm.houseFlat}
                  onChange={(e) =>
                    setAddressForm({
                      ...addressForm,
                      houseFlat: e.target.value,
                    })
                  }
                  className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                />
                <input
                  type='text'
                  required
                  placeholder='Street / Area'
                  value={addressForm.streetArea}
                  onChange={(e) =>
                    setAddressForm({
                      ...addressForm,
                      streetArea: e.target.value,
                    })
                  }
                  className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                />
                <input
                  type='text'
                  placeholder='Landmark (optional)'
                  value={addressForm.landmark}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, landmark: e.target.value })
                  }
                  className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                />
                <div className='grid grid-cols-2 gap-2.5'>
                  <input
                    type='text'
                    required
                    placeholder='City'
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, city: e.target.value })
                    }
                    className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                  />
                  <input
                    type='text'
                    required
                    pattern='[1-9][0-9]{5}'
                    placeholder='6-digit PIN'
                    value={addressForm.pinCode}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        pinCode: e.target.value,
                      })
                    }
                    className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                  />
                </div>
                <select
                  value={addressForm.state}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, state: e.target.value })
                  }
                  className='h-10 w-full border border-[#E5E5E5] bg-white px-3 text-sm'
                >
                  {INDIAN_STATES_AND_UTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type='submit'
                  disabled={addingAddress}
                  className='h-10 w-full bg-[#171717] text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]'
                >
                  {addingAddress ? 'Saving...' : 'Save Address'}
                </button>
              </form>
            )}

            {addresses.length === 0 ? (
              <p className='text-sm text-[#737373]'>No saved addresses yet.</p>
            ) : (
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                {addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className='flex items-start justify-between border border-[#E5E5E5] p-3.5 text-sm'
                  >
                    <div className='space-y-0.5'>
                      <p className='font-semibold text-[#171717] flex items-center gap-1.5'>
                        <MapPin className='h-3.5 w-3.5' />
                        {addr.fullName}
                        {addr.isDefault && (
                          <span className='bg-[#171717] text-[#FAF9F6] px-1.5 py-0.5 text-[9px] uppercase tracking-wider'>
                            Default
                          </span>
                        )}
                      </p>
                      <p className='text-xs text-[#737373]'>
                        {addr.houseFlat}, {addr.streetArea}
                        {addr.landmark ? `, ${addr.landmark}` : ''}
                      </p>
                      <p className='text-xs text-[#737373]'>
                        {addr.city}, {addr.state} — {addr.pinCode}
                      </p>
                      <p className='text-xs text-[#737373]'>
                        Mobile: {addr.phone}
                      </p>
                    </div>
                    <button
                      type='button'
                      onClick={() => handleDeleteAddress(addr._id)}
                      aria-label='Delete address'
                      className='text-[#737373] hover:text-[#DC2626] p-1'
                    >
                      <Trash2 className='h-4 w-4' />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
