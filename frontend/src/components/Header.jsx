import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  Search,
  LogOut,
  Shield,
  ChevronDown,
} from 'lucide-react';
import { useGetStoreConfigQuery } from '../slices/storeApiSlice';
import { useLogoutMutation } from '../slices/usersApiSlice';
import { logout } from '../slices/authSlice';
import { resetCart } from '../slices/cartSlice';
import { clearWishlist } from '../slices/wishlistSlice';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [keyword, setKeyword] = useState('');

  const { cartItems } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);
  const { productIds: guestWishlist } = useSelector((state) => state.wishlist);

  const { data: storeConfig } = useGetStoreConfigQuery();
  const [logoutApiCall] = useLogoutMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const accountRef = useRef(null);

  const bagCount = cartItems.reduce((acc, item) => acc + (item.qty || 0), 0);
  const wishlistCount = userInfo
    ? (userInfo.wishlist || []).length
    : guestWishlist.length;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSearchOpen(false);
        setAccountMenuOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    try {
      await logoutApiCall().unwrap();
    } catch {
      // Clear client state even if cookie already expired
    }
    dispatch(logout());
    dispatch(resetCart());
    dispatch(clearWishlist());
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/shop/search/${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const activeCategories = storeConfig?.activeCategories || [];

  const navLinkClass = ({ isActive }) =>
    `text-xs uppercase tracking-[0.16em] transition-colors ${
      isActive
        ? 'text-[#171717] font-semibold underline underline-offset-8 decoration-[#171717] decoration-[1.5px]'
        : 'text-[#737373] hover:text-[#171717]'
    }`;

  return (
    <>
      <header className='sticky top-0 z-40 border-b border-[#E5E5E5] bg-[#FAF9F6]/95 backdrop-blur-sm'>
        {storeConfig?.announcement?.enabled &&
          storeConfig?.announcement?.text && (
            <div className='bg-[#171717] px-3 py-2 text-center text-[9.5px] sm:text-[11px] font-medium uppercase tracking-[0.08em] sm:tracking-[0.18em] leading-snug text-[#FAF9F6]'>
              <span>{storeConfig.announcement.text}</span>
            </div>
          )}

        <div className='mx-auto grid h-14 sm:h-16 max-w-[1400px] grid-cols-3 items-center px-4 sm:px-6 lg:px-10'>
          {/* Left: Mobile menu toggle + Desktop Nav */}
          <div className='flex items-center gap-6 justify-self-start'>
            <button
              type='button'
              onClick={() => setMobileMenuOpen(true)}
              className='inline-flex h-11 w-11 items-center justify-center -ml-2.5 text-[#171717] md:hidden'
              aria-label='Open navigation menu'
              aria-expanded={mobileMenuOpen}
            >
              <Menu className='h-5 w-5' />
            </button>

            <nav aria-label='Primary' className='hidden md:flex items-center gap-6 lg:gap-8'>
              <NavLink to='/' end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to='/shop' className={navLinkClass}>
                Shop
              </NavLink>
              {activeCategories.length > 1 &&
                activeCategories.map((cat) => (
                  <NavLink
                    key={cat._id}
                    to={`/shop?category=${cat.slug}`}
                    className={navLinkClass}
                  >
                    {cat.name}
                  </NavLink>
                ))}
              <NavLink to='/about' className={navLinkClass}>
                About Us
              </NavLink>
            </nav>
          </div>

          {/* Center: Swaggin Wordmark (true centered column) */}
          <Link
            to='/'
            aria-label='SWAGGIN Home'
            className='justify-self-center inline-flex items-center transition-opacity hover:opacity-80'
          >
            <img
              src='/images/brand/wordmark-dark.webp'
              alt='SWAGGIN'
              width={640}
              height={153}
              className='h-[18px] min-[360px]:h-6 sm:h-7 w-auto object-contain'
            />
          </Link>

          {/* Right: Unified Actions */}
          <div className='flex items-center gap-0.5 sm:gap-2 justify-self-end'>
            <button
              type='button'
              onClick={() => setSearchOpen((prev) => !prev)}
              className='hidden sm:inline-flex h-10 w-10 items-center justify-center text-[#171717] hover:text-[#595959] transition-colors'
              aria-label='Toggle search'
              aria-expanded={searchOpen}
            >
              <Search className='h-4 w-4' />
            </button>

            <Link
              to='/wishlist'
              className='inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 px-1.5 text-[#171717] hover:text-[#595959] transition-colors'
              aria-label={`Wishlist (${wishlistCount} items)`}
            >
              <Heart className='h-4 w-4 shrink-0' />
              {wishlistCount > 0 && (
                <span className='flex h-4 min-w-[16px] items-center justify-center bg-[#171717] px-1 text-[10px] font-semibold leading-none text-[#FAF9F6]'>
                  {wishlistCount}
                </span>
              )}
            </Link>

            {userInfo ? (
              <div className='relative hidden sm:block' ref={accountRef}>
                <button
                  type='button'
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className='inline-flex min-h-[40px] items-center gap-1.5 px-2 text-xs uppercase tracking-[0.12em] text-[#171717] hover:text-[#595959] transition-colors'
                  aria-expanded={accountMenuOpen}
                  aria-haspopup='menu'
                >
                  <User className='h-4 w-4' />
                  <span className='hidden lg:inline max-w-[110px] truncate'>
                    {userInfo.name.split(' ')[0]}
                  </span>
                  <ChevronDown className='h-3 w-3' />
                </button>

                {accountMenuOpen && (
                  <div
                    role='menu'
                    className='absolute right-0 mt-2 w-52 border border-[#E5E5E5] bg-white py-1.5 shadow-sm z-50'
                  >
                    <div className='border-b border-[#E5E5E5] px-4 py-2'>
                      <p className='text-xs font-semibold text-[#171717] truncate'>
                        {userInfo.name}
                      </p>
                      <p className='text-[11px] text-[#737373] truncate'>
                        {userInfo.email}
                      </p>
                    </div>
                    <Link
                      to='/profile'
                      role='menuitem'
                      onClick={() => setAccountMenuOpen(false)}
                      className='block px-4 py-2 text-xs text-[#171717] hover:bg-[#F0EEE9]'
                    >
                      Account &amp; Orders
                    </Link>
                    <Link
                      to='/wishlist'
                      role='menuitem'
                      onClick={() => setAccountMenuOpen(false)}
                      className='block px-4 py-2 text-xs text-[#171717] hover:bg-[#F0EEE9]'
                    >
                      Saved Wishlist
                    </Link>
                    {userInfo.isAdmin && (
                      <Link
                        to='/admin'
                        role='menuitem'
                        onClick={() => setAccountMenuOpen(false)}
                        className='flex items-center gap-2 border-t border-[#E5E5E5] px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-[#F0EEE9]'
                      >
                        <Shield className='h-3.5 w-3.5' />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type='button'
                      role='menuitem'
                      onClick={handleLogout}
                      className='flex w-full items-center gap-2 border-t border-[#E5E5E5] px-4 py-2 text-left text-xs text-[#DC2626] hover:bg-[#F0EEE9]'
                    >
                      <LogOut className='h-3.5 w-3.5' />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to='/login'
                className='hidden sm:inline-flex items-center gap-1.5 p-1.5 text-xs uppercase tracking-[0.12em] text-[#171717] hover:text-[#737373]'
                aria-label='Sign in'
              >
                <User className='h-4 w-4' />
              </Link>
            )}

            <Link
              to='/cart'
              className='inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 px-1.5 text-[#171717] hover:text-[#595959] transition-colors'
              aria-label={`Shopping bag (${bagCount} items)`}
            >
              <ShoppingBag className='h-4 w-4 shrink-0' />
              <span className='flex h-4 min-w-[16px] items-center justify-center bg-[#171717] px-1 text-[10px] font-semibold leading-none text-[#FAF9F6]'>
                {bagCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Expandable Compact Search Bar */}
        {searchOpen && (
          <div className='border-t border-[#E5E5E5] bg-[#FAF9F6] px-4 py-3'>
            <form
              onSubmit={handleSearchSubmit}
              className='mx-auto flex max-w-xl items-center gap-2'
            >
              <input
                type='search'
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder='Search Drop 001 oversized tees...'
                aria-label='Search products'
                className='w-full border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm text-[#171717] placeholder:text-[#737373] focus:border-[#171717] focus:outline-none'
                autoFocus
              />
              <button
                type='submit'
                className='bg-[#171717] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
              >
                Search
              </button>
              <button
                type='button'
                onClick={() => setSearchOpen(false)}
                className='p-2 text-[#737373] hover:text-[#171717]'
                aria-label='Close search'
              >
                <X className='h-4 w-4' />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer rendered outside sticky backdrop-filter header */}
      {mobileMenuOpen && (
        <div
          className='fixed inset-0 z-50 flex md:hidden'
          role='dialog'
          aria-modal='true'
          aria-label='Mobile navigation'
        >
          <div
            className='fixed inset-0 bg-black/50'
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className='relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#FAF9F6] p-6 shadow-2xl overflow-y-auto'>
            <div>
              <div className='flex items-center justify-between border-b border-[#E5E5E5] pb-4'>
                <img
                  src='/images/brand/wordmark-dark.webp'
                  alt='SWAGGIN'
                  width={640}
                  height={153}
                  className='h-5 w-auto object-contain'
                />
                <button
                  type='button'
                  onClick={() => setMobileMenuOpen(false)}
                  className='p-2 -mr-2 text-[#171717]'
                  aria-label='Close navigation menu'
                >
                  <X className='h-5 w-5' />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className='mt-4 flex gap-2'>
                <input
                  type='search'
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder='Search tees...'
                  aria-label='Search products'
                  className='w-full border border-[#E5E5E5] bg-white px-3 py-2 text-sm text-[#171717] focus:border-[#171717] focus:outline-none'
                />
                <button
                  type='submit'
                  className='bg-[#171717] px-3 py-2 text-xs text-[#FAF9F6]'
                  aria-label='Submit search'
                >
                  <Search className='h-4 w-4' />
                </button>
              </form>

              <nav className='mt-6 flex flex-col'>
                <Link
                  to='/'
                  onClick={() => setMobileMenuOpen(false)}
                  className='py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#171717] border-b border-[#E5E5E5]'
                >
                  Home
                </Link>
                <Link
                  to='/shop'
                  onClick={() => setMobileMenuOpen(false)}
                  className='py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#171717] border-b border-[#E5E5E5]'
                >
                  Shop Drop 001
                </Link>
                <Link
                  to='/about'
                  onClick={() => setMobileMenuOpen(false)}
                  className='py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#171717] border-b border-[#E5E5E5]'
                >
                  About Us
                </Link>
                <Link
                  to='/size-guide'
                  onClick={() => setMobileMenuOpen(false)}
                  className='py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#171717] border-b border-[#E5E5E5]'
                >
                  Size Guide
                </Link>
                <Link
                  to='/wishlist'
                  onClick={() => setMobileMenuOpen(false)}
                  className='py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#171717] border-b border-[#E5E5E5]'
                >
                  Wishlist ({wishlistCount})
                </Link>
                <Link
                  to='/cart'
                  onClick={() => setMobileMenuOpen(false)}
                  className='py-3.5 text-sm font-medium uppercase tracking-[0.14em] text-[#171717] border-b border-[#E5E5E5]'
                >
                  Shopping Bag ({bagCount})
                </Link>
              </nav>
            </div>

            <div className='border-t border-[#E5E5E5] pt-4 space-y-2.5'>
              {userInfo ? (
                <>
                  <Link
                    to='/profile'
                    onClick={() => setMobileMenuOpen(false)}
                    className='block w-full border border-[#171717] bg-white px-4 py-2.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#171717]'
                  >
                    My Account ({userInfo.name.split(' ')[0]})
                  </Link>
                  {userInfo.isAdmin && (
                    <Link
                      to='/admin'
                      onClick={() => setMobileMenuOpen(false)}
                      className='block w-full bg-[#171717] px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]'
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type='button'
                    onClick={handleLogout}
                    className='w-full py-2 text-xs uppercase tracking-[0.14em] text-[#DC2626]'
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to='/login'
                  onClick={() => setMobileMenuOpen(false)}
                  className='block w-full bg-[#171717] px-4 py-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#FAF9F6]'
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
