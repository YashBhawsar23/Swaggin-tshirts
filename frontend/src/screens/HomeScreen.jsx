import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Layers, RotateCcw } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import ProductCard from '../components/ProductCard';
import CampaignBanner from '../components/CampaignBanner';
import EditorialImageGrid from '../components/EditorialImageGrid';
import LookbookGallery from '../components/LookbookGallery';
import Message from '../components/Message';
import { ProductGridSkeleton } from '../components/Loader';
import {
  CAMPAIGN_IMAGES,
  LOOKBOOK_IMAGES,
} from '../config/imageConfig';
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
      <CampaignBanner
        variant='hero'
        desktopImage={CAMPAIGN_IMAGES.hero.desktop}
        mobileImage={CAMPAIGN_IMAGES.hero.mobile}
        overlayClass={CAMPAIGN_IMAGES.hero.overlayClass}
        eyebrow='DROP 001'
        title='BUILT DIFFERENT.'
        subtitle='Five designs. One attitude.'
        primaryCta={{ to: '/shop', label: 'Explore the Drop' }}
        secondaryCta={{ to: '/about', label: 'Our Story' }}
      />

      {/* Section 2: The Collection (5 equal-width cards in a single row on desktop) */}
      <section className='mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8'>
        <div className='flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
              Oversized T-Shirts
            </p>
            <h2 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
              THE FIRST DROP.
            </h2>
            <p className='mt-1.5 text-sm sm:text-base text-[#737373]'>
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

        <div className='mt-8'>
          {isLoading ? (
            <ProductGridSkeleton count={5} />
          ) : error ? (
            <Message variant='danger'>
              {error?.data?.message || 'Failed to load products.'}
            </Message>
          ) : (
            <div className='grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5'>
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Editorial Group Campaign */}
      <CampaignBanner
        variant='editorial'
        image={CAMPAIGN_IMAGES.groupCampaign}
        layout={CAMPAIGN_IMAGES.groupCampaign.layout}
        alignment={CAMPAIGN_IMAGES.groupCampaign.alignment}
        orientation={CAMPAIGN_IMAGES.groupCampaign.orientation}
        eyebrow='Editorial // 01'
        title={
          <>
            MORE THAN A{' '}
            <span className='whitespace-nowrap'>T&#8209;SHIRT.</span>
          </>
        }
        subtitle='We started with a single obsession: perfecting the everyday oversized tee for Indian streets. Drop-shoulder geometry, structured drape, and zero loud clutter—just five considered pieces made to anchor your daily uniform.'
        primaryCta={{ to: '/shop', label: 'Shop Drop 001' }}
      />

      {/* Section 4: Streetwear Lookbook Gallery */}
      <LookbookGallery items={LOOKBOOK_IMAGES} />

      {/* Section 5: Brand Philosophy + Editorial Study */}
      <section className='border-t border-[#E5E5E5] bg-white'>
        <div className='mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 space-y-10'>
          <div className='grid grid-cols-1 gap-8 lg:grid-cols-12'>
            <div className='lg:col-span-5'>
              <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
                Philosophy
              </p>
              <h2 className='mt-2.5 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
                WEAR YOUR VIBE.
              </h2>
            </div>
            <div className='lg:col-span-7 space-y-4 text-sm sm:text-base text-[#737373] leading-relaxed'>
              <p>
                Swaggin is built around intentional restraint. Instead of
                flooding our storefront with hundreds of generic SKUs, we launch
                in focused drops—starting with five oversized silhouettes
                crafted for real wearability across Indian climates.
              </p>
              <p>
                Every cut is proportioned for movement, layered effortlessly
                with denim, cargos, or shorts, and designed to hold its boxy
                frame wear after wear.
              </p>
            </div>
          </div>

          <EditorialImageGrid images={CAMPAIGN_IMAGES.editorialPair} />
        </div>
      </section>

      {/* Section 6: Brand Benefits */}
      {benefits.length > 0 && (
        <section className='border-t border-[#E5E5E5] bg-[#FAF9F6]'>
          <div className='mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8'>
            <div className='grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4'>
              {benefits.map((b) => {
                const Icon = benefitIcons[b.key] || ShieldCheck;
                return (
                  <div key={b.key} className='space-y-2'>
                    <Icon className='h-5 w-5 text-[#171717]' strokeWidth={1.6} />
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

      {/* Section 7: Newsletter */}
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
                className='h-12 w-full border border-[#FAF9F6]/25 bg-white/5 px-4 text-sm text-[#FAF9F6] placeholder:text-[#FAF9F6]/50 focus:border-[#FAF9F6] focus:outline-none'
              />
              <button
                type='submit'
                disabled={subscribing}
                className='h-12 shrink-0 bg-[#FAF9F6] px-7 text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] transition-colors hover:bg-[#E5E5E5] disabled:opacity-50'
              >
                {subscribing ? 'Subscribing...' : 'Notify Me'}
              </button>
            </div>

            <label className='inline-flex items-center gap-2.5 text-xs text-[#FAF9F6]/80 cursor-pointer'>
              <input
                type='checkbox'
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className='h-4 w-4 accent-[#FAF9F6]'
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
