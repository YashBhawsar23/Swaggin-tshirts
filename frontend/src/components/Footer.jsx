import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='bg-[#181818] text-[#FAF9F6]'>
      <div className='mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-14 lg:px-10'>
        <div className='grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4 md:gap-10'>
          <div className='col-span-2 space-y-2 md:space-y-3'>
            <Link
              to='/'
              aria-label='SWAGGIN Home'
              className='inline-flex items-center transition-opacity hover:opacity-85'
            >
              <img
                src='/images/brand/wordmark-light.webp'
                alt='SWAGGIN'
                width={640}
                height={153}
                className='h-5 sm:h-6 w-auto object-contain'
              />
            </Link>
            <p className='text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#FAF9F6]/60'>
              Wear Your Vibe.
            </p>
            <p className='max-w-sm text-xs sm:text-sm text-[#FAF9F6]/70 leading-relaxed'>
              Independent Indian streetwear label. Drop 001 features five
              oversized silhouettes engineered for everyday comfort and bold
              restraint.
            </p>
          </div>

          <div className='space-y-2 md:space-y-3'>
            <h3 className='text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]'>
              Explore
            </h3>
            <ul className='space-y-1.5 md:space-y-2.5 text-[13px] sm:text-sm text-[#FAF9F6]/70'>
              <li>
                <Link to='/shop' className='hover:text-[#FAF9F6] transition-colors'>
                  Shop Drop 001
                </Link>
              </li>
              <li>
                <Link to='/about' className='hover:text-[#FAF9F6] transition-colors'>
                  About Us
                </Link>
              </li>
              <li>
                <Link to='/size-guide' className='hover:text-[#FAF9F6] transition-colors'>
                  Size Guide
                </Link>
              </li>
              <li>
                <Link to='/contact' className='hover:text-[#FAF9F6] transition-colors'>
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className='space-y-2 md:space-y-3'>
            <h3 className='text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]'>
              Policies
            </h3>
            <ul className='space-y-1.5 md:space-y-2.5 text-[13px] sm:text-sm text-[#FAF9F6]/70'>
              <li>
                <Link to='/shipping-policy' className='hover:text-[#FAF9F6] transition-colors'>
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to='/returns-policy' className='hover:text-[#FAF9F6] transition-colors'>
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to='/privacy-policy' className='hover:text-[#FAF9F6] transition-colors'>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to='/terms' className='hover:text-[#FAF9F6] transition-colors'>
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className='mt-7 pt-4 md:mt-12 md:pt-6 flex flex-col gap-1.5 md:gap-3 border-t border-white/15 text-[11px] sm:text-xs text-[#FAF9F6]/60 sm:flex-row sm:items-center sm:justify-between'>
          <p>&copy; {currentYear} Swaggin. All rights reserved.</p>
          <p>All prices displayed in Indian Rupees (INR).</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
