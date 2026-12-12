import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import FormContainer from '../components/FormContainer';
import {
  useLoginMutation,
  useMergeWishlistApiMutation,
} from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';
import { setWishlistIds } from '../slices/wishlistSlice';
import { sanitizeRedirectPath } from '../utils/security';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [login, { isLoading }] = useLoginMutation();
  const [mergeWishlistApi] = useMergeWishlistApiMutation();

  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);

  const { search } = useLocation();
  const sp = new URLSearchParams(search);
  const redirect = sanitizeRedirectPath(sp.get('redirect'));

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
      <p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-[#737373]'>
        Swaggin Account
      </p>
      <h1 className='mt-2 font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#171717]'>
        Sign In
      </h1>
      <p className='mt-1.5 text-xs text-[#737373]'>
        Access your saved Indian addresses, wishlist, and order tracking.
      </p>

      <form onSubmit={submitHandler} className='mt-7 space-y-5'>
        <div>
          <label
            htmlFor='login-email'
            className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
          >
            Email Address
          </label>
          <input
            id='login-email'
            type='email'
            required
            autoComplete='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='you@example.com'
            className='mt-1.5 h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3.5 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none'
          />
        </div>

        <div>
          <label
            htmlFor='login-password'
            className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
          >
            Password
          </label>
          <div className='relative mt-1.5'>
            <input
              id='login-password'
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete='current-password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Enter password'
              className='h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] pl-3.5 pr-11 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none'
            />
            <button
              type='button'
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className='absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-[#737373] hover:text-[#171717]'
            >
              {showPassword ? (
                <EyeOff className='h-4 w-4' />
              ) : (
                <Eye className='h-4 w-4' />
              )}
            </button>
          </div>
        </div>

        <button
          type='submit'
          disabled={isLoading}
          className='flex h-12 w-full items-center justify-center gap-2 bg-[#171717] text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a] disabled:opacity-50'
        >
          {isLoading ? 'Signing In...' : 'Sign In'}
          {!isLoading && <ArrowRight className='h-4 w-4' />}
        </button>
      </form>

      <div className='mt-6 border-t border-[#E5E5E5] pt-5 flex flex-col gap-2 text-xs text-[#737373]'>
        <p>
          New to Swaggin?{' '}
          <Link
            to={
              redirect
                ? `/register?redirect=${encodeURIComponent(redirect)}`
                : '/register'
            }
            className='font-semibold text-[#171717] underline underline-offset-4'
          >
            Create an account
          </Link>
        </p>
      </div>
    </FormContainer>
  );
};

export default LoginScreen;
