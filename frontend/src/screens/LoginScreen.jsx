import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import FormContainer from '../components/FormContainer';
import {
  useLoginMutation,
  useMergeWishlistApiMutation,
} from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';
import { setWishlistIds } from '../slices/wishlistSlice';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [login, { isLoading }] = useLoginMutation();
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
    try {
      const res = await login({ email, password }).unwrap();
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
      toast.error(err?.data?.message || err.error || 'Sign in failed');
    }
  };

  return (
    <FormContainer>
      <Meta title='Sign In | SWAGGIN' canonicalPath='/login' />
      <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
        Account
      </p>
      <h1 className='mt-2 font-display text-2xl font-bold uppercase tracking-tight text-[#171717]'>
        Sign In
      </h1>

      <form onSubmit={submitHandler} className='mt-6 space-y-4'>
        <div>
          <label
            htmlFor='login-email'
            className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
          >
            Email Address
          </label>
          <input
            id='login-email'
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
            htmlFor='login-password'
            className='block text-xs font-medium uppercase tracking-wider text-[#737373]'
          >
            Password
          </label>
          <input
            id='login-password'
            type='password'
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder='Enter password'
            className='mt-1.5 w-full border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm focus:border-[#171717] focus:outline-none'
          />
        </div>

        <button
          type='submit'
          disabled={isLoading}
          className='w-full bg-[#171717] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] hover:bg-[#2a2a2a] disabled:opacity-50'
        >
          {isLoading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      <p className='mt-6 text-xs text-[#737373]'>
        New to Swaggin?{' '}
        <Link
          to={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : '/register'}
          className='font-semibold text-[#171717] underline'
        >
          Create an account
        </Link>
      </p>
    </FormContainer>
  );
};

export default LoginScreen;
