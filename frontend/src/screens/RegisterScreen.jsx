import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import FormContainer from '../components/FormContainer';
import {
  useRegisterMutation,
  useMergeWishlistApiMutation,
} from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';
import { setWishlistIds } from '../slices/wishlistSlice';

const RegisterScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [register, { isLoading }] = useRegisterMutation();
  const [mergeWishlistApi] = useMergeWishlistApiMutation();

  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);

  const { search } = useLocation();
  const sp = new URLSearchParams(search);
  const redirect = sp.get('redirect') || '/';

  useEffect(() => {
    if (userInfo) {
      navigate(redirect);
    }
  }, [navigate, redirect, userInfo]);

  const submitHandler = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      const res = await register({ name, email, phone, password }).unwrap();
      let finalWishlist = res.wishlist || [];
      if (guestWishlist.length > 0) {
        try {
          const merged = await mergeWishlistApi(guestWishlist).unwrap();
          finalWishlist = merged.wishlist || finalWishlist;
        } catch {
          // non-blocking merge
        }
      }
      dispatch(setCredentials({ ...res, wishlist: finalWishlist }));
      dispatch(setWishlistIds(finalWishlist));
      localStorage.setItem(
        'expirationTime',
        String(Date.now() + 7 * 24 * 60 * 60 * 1000)
      );
      navigate(redirect);
    } catch (err) {
      toast.error(err?.data?.message || err.error || 'Registration failed');
    }
  };

  return (
    <FormContainer>
      <Meta title='Create Account | SWAGGIN' canonicalPath='/register' />
      <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
        Join Swaggin
      </p>
      <h1 className='mt-2 font-display text-2xl font-bold uppercase tracking-tight text-[#171717]'>
        Create Account
      </h1>

      <form onSubmit={submitHandler} className='mt-6 space-y-4'>
        <div>
          <label
            htmlFor='reg-name'
            className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
          >
            Full Name
          </label>
          <input
            id='reg-name'
            type='text'
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='Aarav Sharma'
            className='mt-1.5 w-full border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:border-[#171717] focus:outline-none'
          />
        </div>

        <div>
          <label
            htmlFor='reg-email'
            className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
          >
            Email Address
          </label>
          <input
            id='reg-email'
            type='email'
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='you@example.com'
            className='mt-1.5 w-full border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:border-[#171717] focus:outline-none'
          />
        </div>

        <div>
          <label
            htmlFor='reg-phone'
            className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
          >
            Mobile Number (Optional, 10 digits)
          </label>
          <input
            id='reg-phone'
            type='tel'
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder='9876543210'
            pattern='[6-9][0-9]{9}'
            className='mt-1.5 w-full border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:border-[#171717] focus:outline-none'
          />
        </div>

        <div>
          <label
            htmlFor='reg-password'
            className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
          >
            Password
          </label>
          <input
            id='reg-password'
            type='password'
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder='Minimum 6 characters'
            className='mt-1.5 w-full border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:border-[#171717] focus:outline-none'
          />
        </div>

        <div>
          <label
            htmlFor='reg-confirm'
            className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
          >
            Confirm Password
          </label>
          <input
            id='reg-confirm'
            type='password'
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder='Re-enter password'
            className='mt-1.5 w-full border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:border-[#171717] focus:outline-none'
          />
        </div>

        <button
          type='submit'
          disabled={isLoading}
          className='w-full bg-[#171717] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] hover:bg-[#2a2a2a] disabled:opacity-50'
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <p className='mt-6 text-xs text-[#737373]'>
        Already have an account?{' '}
        <Link
          to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'}
          className='font-semibold text-[#171717] underline'
        >
          Sign in
        </Link>
      </p>
    </FormContainer>
  );
};

export default RegisterScreen;
