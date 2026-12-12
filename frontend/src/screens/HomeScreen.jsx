import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Layers, RotateCcw } from 'lucide-react';
import { toast } from 'react-toastify';
import Meta from '../components/Meta';
import ProductCard from '../components/ProductCard';
import CampaignBanner from '../components/CampaignBanner';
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

      {/* Section 3: Hero Campaign */}
      <CampaignBanner
        variant='hero'
        desktopImage={CAMPAIGN_IMAGES.hero.desktop}
        mobileImage={CAMPAIGN_IMAGES.hero.mobile}
        overlayClass={CAMPAIGN_IMAGES.hero.overlayClass}
        eyebrow='DROP 001'
        title='BUILT DIFFERENT.'
        subtitle='Five designs. One attitude.'
        primaryCta={{ to: '/shop', label: 'EXPLORE THE DROP' }}
      />

      {/* Section 4: The First Drop — Product Collection */}
      <section className='mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-24'>
        <div className='flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#595959]'>
              OVERSIZED T-SHIRTS
            </p>
            <h2 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
              THE FIRST DROP.
            </h2>
            <p className='mt-1.5 text-sm sm:text-base text-[#595959]'>
              Oversized silhouettes. Everyday comfort. Unmistakable style.
            </p>
          </div>
          <Link
            to='/shop'
            className='inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] hover:underline underline-offset-4'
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
            <div className='grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-5 lg:gap-x-6'>
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 5: More Than a T-Shirt — Editorial & Interactive Shop the Look */}
      <CampaignBanner
        variant='editorial'
        image={CAMPAIGN_IMAGES.groupCampaign}
        layout={CAMPAIGN_IMAGES.groupCampaign.layout}
        alignment={CAMPAIGN_IMAGES.groupCampaign.alignment}
        orientation={CAMPAIGN_IMAGES.groupCampaign.orientation}
        eyebrow='EDITORIAL // 01'
        title={
          <>
            MORE THAN A{' '}
            <span className='whitespace-nowrap'>T&#8209;SHIRT.</span>
          </>
        }
        subtitle='Five designs. Five expressions of individuality. Built around oversized silhouettes, bold graphics, and everyday movement. DROP 001 is designed to let you wear your identity without compromise.'
        primaryCta={{ to: '/shop', label: 'SHOP DROP 001' }}
        hotspots={CAMPAIGN_IMAGES.shopTheLookHotspots}
        products={products}
      />

      {/* Section 6: Streetwear Editorial Lookbook */}
      <LookbookGallery items={LOOKBOOK_IMAGES} />

      {/* Section 7: Wear Your Vibe — Brand Philosophy (Typography-Driven Dark Statement) */}
      <section className='bg-[#181818] text-[#FAF9F6]'>
        <div className='mx-auto max-w-[1400px] px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-24 space-y-12'>
          <div className='grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end'>
            <div className='lg:col-span-6 space-y-3'>
              <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF9F6]/65'>
                THE SWAGGIN PHILOSOPHY
              </p>
              <h2 className='font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-[#FAF9F6]'>
                WEAR YOUR VIBE.
              </h2>
            </div>
            <div className='lg:col-span-6 lg:text-right'>
              <p className='text-base sm:text-lg text-[#FAF9F6]/85'>
                Not made to fit in. Made to feel like you.
              </p>
            </div>
          </div>

          <div className='grid grid-cols-1 border-y border-white/15 divide-y divide-white/15 md:grid-cols-3 md:divide-y-0 md:divide-x'>
            <div className='py-6 md:py-8 md:pr-8 space-y-2'>
              <p className='text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]/50'>
                01
              </p>
              <h3 className='font-display text-lg font-semibold uppercase tracking-wide text-[#FAF9F6]'>
                Intentional Fit
              </h3>
              <p className='text-sm text-[#FAF9F6]/70'>
                Oversized. Structured. Effortless.
              </p>
            </div>

            <div className='py-6 md:py-8 md:px-8 space-y-2'>
              <p className='text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]/50'>
                02
              </p>
              <h3 className='font-display text-lg font-semibold uppercase tracking-wide text-[#FAF9F6]'>
                Individual Identity
              </h3>
              <p className='text-sm text-[#FAF9F6]/70'>
                Express yourself through design.
              </p>
            </div>

            <div className='py-6 md:py-8 md:pl-8 space-y-2'>
              <p className='text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]/50'>
                03
              </p>
              <h3 className='font-display text-lg font-semibold uppercase tracking-wide text-[#FAF9F6]'>
                Focused Drops
              </h3>
              <p className='text-sm text-[#FAF9F6]/70'>
                Considered collections, not endless clutter.
              </p>
            </div>
          </div>

          <div>
            <Link
              to='/about'
              className='inline-flex items-center gap-2.5 border border-[#FAF9F6]/45 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#FAF9F6] hover:text-[#181818]'
            >
              DISCOVER OUR STORY
              <ArrowRight className='h-4 w-4' />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 8: Customer Assurance */}
      {benefits.length > 0 && (
        <section className='border-b border-[#E5E5E5] bg-[#FAF9F6]'>
          <div className='mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-10'>
            <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#E5E5E5]'>
              {benefits.map((b, idx) => {
                const Icon = benefitIcons[b.key] || ShieldCheck;
                return (
                  <div
                    key={b.key}
                    className={`space-y-1.5 ${
                      idx === 0
                        ? 'lg:pr-6'
                        : idx === benefits.length - 1
                          ? 'lg:pl-6'
                          : 'lg:px-6'
                    }`}
                  >
                    <div className='flex items-center gap-2.5'>
                      <Icon className='h-4 w-4 text-[#171717]' strokeWidth={1.6} />
                      <h3 className='font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#171717]'>
                        {b.title}
                      </h3>
                    </div>
                    <p className='text-xs text-[#595959] leading-relaxed'>
                      {b.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 9: Newsletter Subscription */}
      <section className='border-b border-[#E5E5E5] bg-[#F0EEE9] text-[#171717]'>
        <div className='mx-auto max-w-2xl px-4 py-14 text-center sm:px-6 sm:py-20'>
          <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-[#595959]'>
            Early Access
          </p>
          <h2 className='mt-3 font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
            DON&apos;T MISS THE NEXT DROP.
          </h2>
          <p className='mt-3 text-sm text-[#595959]'>
            Be the first to know about upcoming drops, new designs, and updates
            from SWAGGIN.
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
                className='h-12 w-full border border-[#D4D4D4] bg-white px-4 text-sm text-[#171717] placeholder:text-[#595959] focus:border-[#171717] focus:outline-none'
              />
              <button
                type='submit'
                disabled={subscribing}
                className='h-12 shrink-0 bg-[#181818] px-7 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a] disabled:opacity-50'
              >
                {subscribing ? 'Subscribing...' : 'Subscribe'}
              </button>
            </div>

            <label className='inline-flex items-center gap-2.5 text-xs text-[#595959] cursor-pointer'>
              <input
                type='checkbox'
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className='h-4 w-4 accent-[#171717]'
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
