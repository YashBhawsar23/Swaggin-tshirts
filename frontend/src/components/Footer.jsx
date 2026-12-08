import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='border-t border-[#E5E5E5] bg-[#F0EEE9] text-[#171717]'>
      <div className='mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 gap-10 md:grid-cols-4'>
          <div className='md:col-span-2 space-y-3'>
            <Link
              to='/'
              className='inline-block font-display text-xl font-bold uppercase tracking-[0.22em] text-[#171717]'
            >
              SWAGGIN
            </Link>
            <p className='text-xs uppercase tracking-[0.16em] text-[#737373]'>
              Wear Your Vibe.
            </p>
            <p className='max-w-sm text-sm text-[#737373] leading-relaxed'>
              Independent Indian streetwear label. Drop 001 features five
              oversized silhouettes engineered for everyday comfort and bold
              restraint.
            </p>
          </div>

          <div className='space-y-3'>
            <h3 className='text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]'>
              Explore
            </h3>
            <ul className='space-y-2.5 text-sm text-[#737373]'>
              <li>
                <Link to='/shop' className='hover:text-[#171717]'>
                  Shop Drop 001
                </Link>
              </li>
              <li>
                <Link to='/about' className='hover:text-[#171717]'>
                  About Us
                </Link>
              </li>
              <li>
                <Link to='/size-guide' className='hover:text-[#171717]'>
                  Size Guide
                </Link>
              </li>
              <li>
                <Link to='/contact' className='hover:text-[#171717]'>
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className='space-y-3'>
            <h3 className='text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]'>
              Policies
            </h3>
            <ul className='space-y-2.5 text-sm text-[#737373]'>
              <li>
                <Link to='/shipping-policy' className='hover:text-[#171717]'>
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to='/returns-policy' className='hover:text-[#171717]'>
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to='/privacy-policy' className='hover:text-[#171717]'>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to='/terms' className='hover:text-[#171717]'>
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className='mt-12 flex flex-col gap-3 border-t border-[#E5E5E5] pt-6 text-xs text-[#737373] sm:flex-row sm:items-center sm:justify-between'>
          <p>&copy; {currentYear} Swaggin. All rights reserved.</p>
          <p>All prices displayed in Indian Rupees (INR).</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
