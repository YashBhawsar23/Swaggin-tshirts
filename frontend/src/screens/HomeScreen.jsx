import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Layers, RotateCcw } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import ProductCard from '../components/ProductCard';
import Message from '../components/Message';
import { ProductGridSkeleton } from '../components/Loader';
import { useGetProductsQuery } from '../slices/productsApiSlice';
import {
  useGetStoreConfigQuery,
  useSubscribeNewsletterMutation,
} from '../slices/storeApiSlice';

const benefitIcons = {
  payments: ShieldCheck,
  shipping: Truck,
  fit: Layers,
  returns: RotateCcw,
};

const HomeScreen = () => {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState(null);

  const { data: productsData, isLoading, error } = useGetProductsQuery({});
  const { data: storeConfig } = useGetStoreConfigQuery();
  const [subscribeNewsletter, { isLoading: subscribing }] =
    useSubscribeNewsletterMutation();

  const products = productsData?.products || [];
  const benefits = (storeConfig?.benefits || []).filter((b) => b.enabled);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsletterMsg(null);
    try {
      const res = await subscribeNewsletter({
        email,
        consentGiven: consent,
      }).unwrap();
      setNewsletterMsg({ type: 'success', text: res.message });
      setEmail('');
      setConsent(false);
    } catch (err) {
      const msg = err?.data?.message || 'Unable to subscribe right now.';
      setNewsletterMsg({ type: 'danger', text: msg });
      toast.error(msg);
    }
  };

  return (
    <>
      <Meta
        title='SWAGGIN — Wear Your Vibe | Drop 001 Oversized Streetwear'
        description='Drop 001 is here. Five heavyweight oversized T-shirts crafted for Indian streetwear.'
        canonicalPath='/'
      />

      {/* Section 1: Hero Campaign */}
      <section className='relative overflow-hidden bg-[#171717] text-[#FAF9F6]'>
        <div className='relative mx-auto max-w-7xl'>
          <picture className='block w-full'>
            <source
              media='(max-width: 767px)'
              srcSet='/images/campaign/hero-mobile.svg'
            />
            <img
              src='/images/campaign/hero-desktop.svg'
              alt='Swaggin Drop 001 oversized streetwear campaign'
              className='h-[72vh] min-h-[520px] max-h-[760px] w-full object-cover opacity-85'
            />
          </picture>
          <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent' />

          <div className='absolute inset-0 flex items-end'>
            <div className='w-full px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8'>
              <span className='inline-block bg-[#C6F432] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#171717]'>
                DROP 001
              </span>
              <h1 className='mt-4 font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight text-[#FAF9F6]'>
                BUILT DIFFERENT.
              </h1>
              <p className='mt-3 max-w-md text-base sm:text-lg text-[#FAF9F6]/85'>
                Five designs. One attitude.
              </p>
              <div className='mt-7 flex flex-wrap items-center gap-4'>
                <Link
                  to='/shop'
                  className='inline-flex items-center gap-2.5 bg-[#FAF9F6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] transition-colors hover:bg-[#C6F432]'
                >
                  Explore the Drop
                  <ArrowRight className='h-4 w-4' />
                </Link>
                <Link
                  to='/about'
                  className='inline-flex items-center border border-[#FAF9F6]/40 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF9F6] hover:border-[#FAF9F6]'
                >
                  Our Story
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: The Collection (5 Oversized Tees) */}
      <section className='mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8'>
        <div className='flex flex-col gap-4 border-b border-[#E5E5E5] pb-8 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
              Oversized T-Shirts
            </p>
            <h2 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
              THE FIRST DROP.
            </h2>
            <p className='mt-2 text-sm sm:text-base text-[#737373]'>
              Oversized silhouettes. Everyday comfort. Unmistakable style.
            </p>
          </div>
          <Link
            to='/shop'
            className='inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] hover:underline underline-offset-4'
          >
            View All ({products.length || 5})
            <ArrowRight className='h-3.5 w-3.5' />
          </Link>
        </div>

        <div className='mt-10'>
          {isLoading ? (
            <ProductGridSkeleton count={5} />
          ) : error ? (
            <Message variant='danger'>
              {error?.data?.message || 'Failed to load products.'}
            </Message>
          ) : (
            <div className='grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-7'>
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Editorial Campaign */}
      <section className='border-y border-[#E5E5E5] bg-[#F0EEE9]'>
        <div className='mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24'>
          <div className='lg:col-span-6'>
            <div className='aspect-[4/5] overflow-hidden border border-[#E5E5E5] bg-[#E6E1D6]'>
              <img
                src='/images/campaign/editorial-lifestyle.svg'
                alt='Swaggin Drop 001 editorial lifestyle lookbook'
                loading='lazy'
                className='h-full w-full object-cover'
              />
            </div>
          </div>
          <div className='lg:col-span-6 lg:pl-8 space-y-6'>
            <span className='inline-block border border-[#171717] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#171717]'>
              Editorial // 01
            </span>
            <h2 className='font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#171717]'>
              MORE THAN A T-SHIRT.
            </h2>
            <p className='text-base text-[#737373] leading-relaxed'>
              We started with a single obsession: perfecting the everyday
              oversized tee for Indian streets. Drop-shoulder geometry,
              structured drape, and zero loud clutter—just five considered
              pieces made to anchor your daily uniform.
            </p>
            <div className='pt-2'>
              <Link
                to='/shop'
                className='inline-flex items-center gap-2 bg-[#171717] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#2a2a2a]'
              >
                Shop Drop 001
                <ArrowRight className='h-4 w-4' />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Brand Philosophy */}
      <section className='mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8'>
        <div className='grid grid-cols-1 gap-10 lg:grid-cols-12'>
          <div className='lg:col-span-5'>
            <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
              Philosophy
            </p>
            <h2 className='mt-3 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
              WEAR YOUR VIBE.
            </h2>
          </div>
          <div className='lg:col-span-7 space-y-4 text-sm sm:text-base text-[#737373] leading-relaxed'>
            <p>
              Swaggin is built around intentional restraint. Instead of flooding
              our storefront with hundreds of generic SKUs, we launch in focused
              drops—starting with five oversized silhouettes crafted for real
              wearability across Indian climates.
            </p>
            <p>
              Every cut is proportioned for movement, layered effortlessly with
              denim, cargos, or shorts, and designed to hold its boxy frame
              wear after wear.
            </p>
          </div>
        </div>
      </section>

      {/* Section 5: Brand Benefits */}
      {benefits.length > 0 && (
        <section className='border-t border-[#E5E5E5] bg-white'>
          <div className='mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8'>
            <div className='grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4'>
              {benefits.map((b) => {
                const Icon = benefitIcons[b.key] || ShieldCheck;
                return (
                  <div key={b.key} className='space-y-2'>
                    <Icon className='h-5 w-5 text-[#171717]' />
                    <h3 className='font-display text-sm font-semibold uppercase tracking-[0.12em] text-[#171717]'>
                      {b.title}
                    </h3>
                    <p className='text-xs text-[#737373] leading-relaxed'>
                      {b.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 6: Newsletter */}
      <section className='border-t border-[#E5E5E5] bg-[#171717] text-[#FAF9F6]'>
        <div className='mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8'>
          <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C6F432]'>
            Early Access
          </p>
          <h2 className='mt-3 font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight'>
            STAY AHEAD OF THE NEXT DROP.
          </h2>
          <p className='mt-3 text-sm text-[#FAF9F6]/75'>
            Receive updates on restocks and upcoming Swaggin releases. No spam.
          </p>

          <form onSubmit={handleNewsletterSubmit} className='mt-8 space-y-4'>
            <div className='flex flex-col gap-3 sm:flex-row'>
              <input
                type='email'
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='Enter your email address'
                aria-label='Email address for drop updates'
                className='w-full border border-[#FAF9F6]/25 bg-white/5 px-4 py-3 text-sm text-[#FAF9F6] placeholder:text-[#FAF9F6]/50 focus:border-[#C6F432] focus:outline-none'
              />
              <button
                type='submit'
                disabled={subscribing}
                className='shrink-0 bg-[#C6F432] px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#171717] transition-opacity hover:opacity-90 disabled:opacity-50'
              >
                {subscribing ? 'Subscribing...' : 'Notify Me'}
              </button>
            </div>

            <label className='inline-flex items-center gap-2.5 text-xs text-[#FAF9F6]/80 cursor-pointer'>
              <input
                type='checkbox'
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className='h-4 w-4 accent-[#C6F432]'
              />
              <span>
                I agree to receive email updates from Swaggin regarding drops and
                releases.
              </span>
            </label>

            {newsletterMsg && (
              <div className='mx-auto max-w-md pt-2 text-left'>
                <Message variant={newsletterMsg.type}>
                  {newsletterMsg.text}
                </Message>
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
};

export default HomeScreen;
