import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import FormContainer from '../components/FormContainer';
import {
  useRegisterMutation,
  useMergeWishlistApiMutation,
} from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';
import { setWishlistIds } from '../slices/wishlistSlice';
import { sanitizeRedirectPath } from '../utils/security';

const RegisterScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [register, { isLoading }] = useRegisterMutation();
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
      <p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-[#595959]'>
        Join Swaggin
      </p>
      <h1 className='mt-2 font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#171717]'>
        Create Account
      </h1>
      <p className='mt-1.5 text-xs text-[#595959]'>
        Save your Indian delivery addresses and track Drop 001 orders.
      </p>

      <form onSubmit={submitHandler} className='mt-6 space-y-4'>
        <div>
          <label
            htmlFor='reg-name'
            className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
          >
            Full Name
          </label>
          <input
            id='reg-name'
            type='text'
            required
            autoComplete='name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='Aarav Sharma'
            className='mt-1.5 h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
          />
        </div>

        <div>
          <label
            htmlFor='reg-email'
            className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
          >
            Email Address
          </label>
          <input
            id='reg-email'
            type='email'
            required
            autoComplete='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='you@example.com'
            className='mt-1.5 h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
          />
        </div>

        <div>
          <label
            htmlFor='reg-phone'
            className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
          >
            Mobile Number (Optional, 10 digits)
          </label>
          <input
            id='reg-phone'
            type='tel'
            autoComplete='tel'
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder='9876543210'
            pattern='[6-9][0-9]{9}'
            className='mt-1.5 h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
          />
        </div>

        <div>
          <label
            htmlFor='reg-password'
            className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
          >
            Password
          </label>
          <div className='relative mt-1.5'>
            <input
              id='reg-password'
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete='new-password'
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='8+ chars (letter & number)'
              className='h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] pl-3.5 pr-11 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
            />
            <button
              type='button'
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className='absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-[#595959] hover:text-[#171717]'
            >
              {showPassword ? (
                <EyeOff className='h-4 w-4' />
              ) : (
                <Eye className='h-4 w-4' />
              )}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor='reg-confirm'
            className='block text-xs font-medium uppercase tracking-wider text-[#595959]'
          >
            Confirm Password
          </label>
          <input
            id='reg-confirm'
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete='new-password'
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder='Re-enter password'
            className='mt-1.5 h-11 w-full border border-[#E5E5E5] bg-[#FAF9F6] px-3.5 text-sm focus:border-[#171717] focus:bg-white focus:outline-none'
          />
        </div>

        <button
          type='submit'
          disabled={isLoading}
          className='flex h-12 w-full items-center justify-center gap-2 bg-[#171717] text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a] disabled:opacity-50'
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
          {!isLoading && <ArrowRight className='h-4 w-4' />}
        </button>
      </form>

      <div className='mt-6 border-t border-[#E5E5E5] pt-5 text-xs text-[#737373]'>
        Already have an account?{' '}
        <Link
          to={
            redirect
              ? `/login?redirect=${encodeURIComponent(redirect)}`
              : '/login'
          }
          className='font-semibold text-[#171717] underline underline-offset-4'
        >
          Sign in
        </Link>
      </div>
    </FormContainer>
  );
};

export default RegisterScreen;
