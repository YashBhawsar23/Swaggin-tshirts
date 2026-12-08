import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Meta from '../components/Meta';
import ProductImage from '../components/ProductImage';
import {
  CAMPAIGN_IMAGES,
  LOOKBOOK_IMAGES,
  resolveProductCardImages,
} from '../config/imageConfig';
import { useGetProductsQuery } from '../slices/productsApiSlice';

const ABOUT_HERO_MOBILE = {
  id: 'about-hero-mobile',
  src: '/images/campaigns/hero/hero-01.webp',
  webpSrc: '/images/campaigns/hero/hero-01.webp',
  alt: 'Three SWAGGIN models wearing Black, Beige, and Navy Blue Drop 001 oversized tees',
  width: 682,
  height: 1024,
  objectFit: 'cover',
  objectPosition: 'center top',
};

const DETAIL_STUDY_IMAGES = [
  {
    id: 'about-detail-graphics',
    src: '/images/products/panther-beige/detail-front-01.webp',
    webpSrc: '/images/products/panther-beige/detail-front-01.webp',
    alt: 'Close-up of contrasting blue SWAGGIN chest typography on beige oversized tee',
    caption: 'DISTINCTIVE GRAPHICS',
    width: 682,
    height: 1024,
    objectFit: 'cover',
    objectPosition: 'center center',
  },
  {
    id: 'about-detail-silhouette',
    src: '/images/products/feel-black/lifestyle-front-01.webp',
    webpSrc: '/images/products/feel-black/lifestyle-front-01.webp',
    alt: 'Model seated in studio wearing relaxed drop-shoulder Feel Something Black oversized tee',
    caption: 'RELAXED SILHOUETTES',
    width: 682,
    height: 1024,
    objectFit: 'cover',
    objectPosition: 'center top',
  },
  {
    id: 'about-detail-expression',
    src: '/images/products/pulp-fiction-navy/detail-back-01.webp',
    webpSrc: '/images/products/pulp-fiction-navy/detail-back-01.webp',
    alt: 'Close-up of Pulp Fiction back graphic print on deep navy oversized tee',
    caption: 'EVERYDAY EXPRESSION',
    width: 682,
    height: 1024,
    objectFit: 'cover',
    objectPosition: 'center center',
  },
];

const FALLBACK_DROP_PIECES = [
  { slug: 'urban-drift-oversized-tee', name: 'Spring Theory Oversized Tee' },
  { slug: 'rebel-oversized-tee', name: 'Stylin’ & Profilin’ Oversized Tee' },
  { slug: 'outlier-oversized-tee', name: 'Pulp Fiction Oversized Tee' },
  { slug: 'sandstorm-oversized-tee', name: 'Silent Predator Oversized Tee' },
  { slug: 'midnight-oversized-tee', name: 'Feel Something Oversized Tee' },
];

const AboutScreen = () => {
  const [heroVisible, setHeroVisible] = useState(false);
  const { data: productsData, isLoading: loadingProducts } = useGetProductsQuery(
    {}
  );

  useEffect(() => {
    const id = requestAnimationFrame(() => setHeroVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const products =
    productsData?.products?.length > 0
      ? productsData.products
      : FALLBACK_DROP_PIECES;

  const staircasePhoto =
    LOOKBOOK_IMAGES.find((img) => img.id === 'lookbook-lifestyle') ||
    LOOKBOOK_IMAGES[1];
  const crewCarPhoto =
    LOOKBOOK_IMAGES.find((img) => img.id === 'lookbook-crew') ||
    LOOKBOOK_IMAGES[3];

  return (
    <div className='bg-[#FAF9F6] text-[#171717]'>
      <Meta
        title='About SWAGGIN | Built Different. Wear Your Vibe.'
        description='Discover SWAGGIN, an independent streetwear brand focused on individuality, oversized silhouettes and distinctive graphic designs. Explore the story behind Drop 001.'
        canonicalPath='/about'
        ogImage='/images/campaign/drop-001/hero-desktop.webp'
      />

      {/* Section 01 — Cinematic Brand Hero */}
      <section className='relative overflow-hidden bg-[#181818] text-[#FAF9F6]'>
        <div className='relative mx-auto w-full max-w-[1600px]'>
          {/* Desktop 5-model landscape campaign hero */}
          <div className='hidden md:block relative h-[76vh] min-h-[540px] max-h-[720px] w-full overflow-hidden'>
            <ProductImage
              image={CAMPAIGN_IMAGES.hero.desktop}
              fallbackLabel='THE SWAGGIN COLLECTIVE'
              tone='dark'
              priority
              fetchPriority='high'
              sizes='100vw'
            />
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181818]/90 via-[#181818]/30 to-transparent'
            />
          </div>

          {/* Mobile portrait campaign hero */}
          <div className='md:hidden relative aspect-[3/4] max-h-[580px] w-full overflow-hidden'>
            <ProductImage
              image={ABOUT_HERO_MOBILE}
              fallbackLabel='THE SWAGGIN COLLECTIVE'
              tone='dark'
              priority
              fetchPriority='high'
              sizes='100vw'
            />
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181818]/95 via-[#181818]/40 to-transparent'
            />
          </div>

          <div className='pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-8 sm:px-6 sm:pb-12 lg:px-10 lg:pb-14'>
            <div
              className={`mx-auto max-w-[1400px] transition-all duration-700 ease-out ${
                heroVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2'
              }`}
            >
              <p className='text-[11px] font-semibold uppercase tracking-[0.26em] text-[#FAF9F6]/85'>
                THE SWAGGIN COLLECTIVE
              </p>
              <h1 className='mt-2.5 font-display text-[clamp(2.5rem,6.4vw,5.75rem)] font-bold uppercase leading-[0.94] tracking-tight text-[#FAF9F6]'>
                MORE THAN
                <br />A{' '}
                <span className='whitespace-nowrap'>T&#8209;SHIRT.</span>
              </h1>
              <p className='mt-3 max-w-md text-sm sm:text-base text-[#FAF9F6]/85'>
                Five designs. Different personalities. One attitude.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02 — Our Story (Asymmetric Split Layout) */}
      <section className='mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-28'>
        <div className='grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16'>
          <div className='lg:col-span-6 space-y-6'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-[0.22em] text-[#737373]'>
                01 // OUR STORY
              </p>
              <h2 className='mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-[#171717]'>
                BUILT DIFFERENT.
              </h2>
            </div>

            <div className='max-w-lg space-y-4 text-sm sm:text-base text-[#737373] leading-relaxed'>
              <p>
                SWAGGIN is built around a simple idea: what you wear should
                reflect who you are.
              </p>
              <p>
                We believe streetwear is more than clothing. It&apos;s an
                expression of individuality, confidence and everyday attitude.
              </p>
              <p>
                Our approach is intentionally focused. Instead of chasing every
                trend, we bring together distinctive graphics, relaxed
                silhouettes and versatile designs that speak for themselves.
              </p>
              <p className='pt-1 font-display text-sm font-semibold uppercase tracking-[0.12em] text-[#171717]'>
                Five designs. Five identities. One collective.
              </p>
            </div>
          </div>

          <div className='lg:col-span-6'>
            <div className='mx-auto w-full max-w-[540px] lg:ml-auto lg:mr-0 aspect-[4/5] overflow-hidden bg-[#F0EEE9]'>
              <ProductImage
                image={staircasePhoto}
                fallbackLabel='OUR STORY'
                sizes='(min-width: 1024px) 44vw, 100vw'
                imgClassName='transition-transform duration-700 hover:scale-[1.02]'
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 03 — Brand Manifesto */}
      <section className='bg-[#181818] text-[#FAF9F6]'>
        <div className='mx-auto max-w-[1400px] px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32'>
          <div className='space-y-4 sm:space-y-5'>
            <p className='font-display text-[clamp(1.85rem,4.8vw,4.5rem)] font-bold uppercase leading-[1.02] tracking-tight text-[#FAF9F6]'>
              NOT MADE TO BLEND IN.
            </p>
            <p className='font-display text-[clamp(1.85rem,4.8vw,4.5rem)] font-bold uppercase leading-[1.02] tracking-tight text-[#FAF9F6]/65'>
              NOT DEFINED BY TRENDS.
            </p>
            <p className='font-display text-[clamp(1.85rem,4.8vw,4.5rem)] font-bold uppercase leading-[1.02] tracking-tight text-[#FAF9F6]'>
              WEAR WHAT FEELS LIKE YOU.
            </p>
          </div>

          <div className='mt-10 border-t border-white/15 pt-6 sm:mt-12'>
            <p className='text-xs font-semibold uppercase tracking-[0.24em] text-[#FAF9F6]/70'>
              SWAGGIN — WEAR YOUR VIBE.
            </p>
          </div>
        </div>
      </section>

      {/* Section 04 — Our Philosophy */}
      <section className='border-b border-[#E5E5E5] bg-[#FAF9F6]'>
        <div className='mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24 space-y-12'>
          <div className='max-w-2xl'>
            <p className='text-xs font-semibold uppercase tracking-[0.22em] text-[#737373]'>
              02 // THE PHILOSOPHY
            </p>
            <h2 className='mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-[#171717]'>
              INDIVIDUALITY OVER EVERYTHING.
            </h2>
          </div>

          <div className='grid grid-cols-1 border-t border-[#E5E5E5] divide-y divide-[#E5E5E5] md:grid-cols-3 md:divide-y-0 md:divide-x'>
            <div className='py-7 md:py-8 md:pr-8 space-y-3'>
              <p className='font-display text-3xl font-bold text-[#171717]/20'>
                01
              </p>
              <h3 className='font-display text-lg font-bold uppercase tracking-[0.08em] text-[#171717]'>
                EXPRESSION
              </h3>
              <p className='text-sm text-[#737373] leading-relaxed'>
                Streetwear is personal. Every graphic and every colour offers a
                different way to express yourself.
              </p>
            </div>

            <div className='py-7 md:py-8 md:px-8 space-y-3'>
              <p className='font-display text-3xl font-bold text-[#171717]/20'>
                02
              </p>
              <h3 className='font-display text-lg font-bold uppercase tracking-[0.08em] text-[#171717]'>
                SILHOUETTE
              </h3>
              <p className='text-sm text-[#737373] leading-relaxed'>
                Relaxed proportions, oversized fits and effortless styling
                designed around everyday movement.
              </p>
            </div>

            <div className='py-7 md:py-8 md:pl-8 space-y-3'>
              <p className='font-display text-3xl font-bold text-[#171717]/20'>
                03
              </p>
              <h3 className='font-display text-lg font-bold uppercase tracking-[0.08em] text-[#171717]'>
                IDENTITY
              </h3>
              <p className='text-sm text-[#737373] leading-relaxed'>
                Different personalities. Different perspectives. A shared
                appreciation for individual style.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 05 — The SWAGGIN Collective */}
      <section className='border-b border-[#E5E5E5] bg-[#F0EEE9]'>
        <div className='mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24 space-y-8'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'>
            <h2 className='font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-[#171717]'>
              DIFFERENT BY DESIGN.
            </h2>
            <p className='text-sm sm:text-base text-[#737373]'>
              Five individual identities. One collective.
            </p>
          </div>

          <div className='aspect-[16/9] w-full overflow-hidden bg-[#E5E5E5]'>
            <ProductImage
              image={CAMPAIGN_IMAGES.groupCampaign}
              fallbackLabel='DIFFERENT BY DESIGN'
              sizes='(min-width: 1400px) 1320px, 100vw'
            />
          </div>
        </div>
      </section>

      {/* Section 06 — Designed to Be Worn */}
      <section className='mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24 space-y-8'>
        <div className='border-b border-[#E5E5E5] pb-6'>
          <p className='text-xs font-semibold uppercase tracking-[0.22em] text-[#737373]'>
            03 // THE DETAILS
          </p>
          <h2 className='mt-2.5 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
            IT&apos;S ALL IN THE DETAILS.
          </h2>
        </div>

        <div className='grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start lg:gap-8'>
          <figure className='group md:col-span-4 md:mt-10 flex flex-col'>
            <div className='relative aspect-[4/5] w-full overflow-hidden bg-[#F0EEE9]'>
              <ProductImage
                image={DETAIL_STUDY_IMAGES[0]}
                fallbackLabel='DISTINCTIVE GRAPHICS'
                sizes='(min-width: 768px) 33vw, 100vw'
                imgClassName='transition-transform duration-500 group-hover:scale-[1.02]'
              />
            </div>
            <figcaption className='mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171717]'>
              {DETAIL_STUDY_IMAGES[0].caption}
            </figcaption>
          </figure>

          <figure className='group md:col-span-5 flex flex-col'>
            <div className='relative aspect-[4/5] w-full overflow-hidden bg-[#F0EEE9]'>
              <ProductImage
                image={DETAIL_STUDY_IMAGES[1]}
                fallbackLabel='RELAXED SILHOUETTES'
                sizes='(min-width: 768px) 40vw, 100vw'
                imgClassName='transition-transform duration-500 group-hover:scale-[1.02]'
              />
            </div>
            <figcaption className='mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171717]'>
              {DETAIL_STUDY_IMAGES[1].caption}
            </figcaption>
          </figure>

          <figure className='group md:col-span-3 md:mt-20 flex flex-col'>
            <div className='relative aspect-[2/3] w-full overflow-hidden bg-[#F0EEE9]'>
              <ProductImage
                image={DETAIL_STUDY_IMAGES[2]}
                fallbackLabel='EVERYDAY EXPRESSION'
                sizes='(min-width: 768px) 25vw, 100vw'
                imgClassName='transition-transform duration-500 group-hover:scale-[1.02]'
              />
            </div>
            <figcaption className='mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171717]'>
              {DETAIL_STUDY_IMAGES[2].caption}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Section 07 — DROP 001 Strip */}
      <section className='border-y border-[#E5E5E5] bg-[#F0EEE9]'>
        <div className='mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 space-y-8'>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-[0.22em] text-[#737373]'>
                04 // THE FIRST DROP
              </p>
              <h2 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
                FIVE DESIGNS.
                <br className='sm:hidden' /> ONE ATTITUDE.
              </h2>
            </div>

            <Link
              to='/shop'
              className='inline-flex items-center justify-center gap-2.5 bg-[#171717] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a]'
            >
              EXPLORE DROP 001
              <ArrowRight className='h-4 w-4' />
            </Link>
          </div>

          {loadingProducts && !productsData ? (
            <div className='flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:gap-5'>
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className='w-[58vw] shrink-0 sm:w-[36vw] lg:w-auto animate-pulse space-y-3'
                >
                  <div className='aspect-[2/3] w-full bg-[#E5E5E5]' />
                  <div className='h-3.5 w-3/4 bg-[#E5E5E5]' />
                </div>
              ))}
            </div>
          ) : (
            <div className='flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:pb-0'>
              {products.slice(0, 5).map((item) => {
                const { primary } = resolveProductCardImages(item);
                return (
                  <Link
                    key={item._id || item.slug}
                    to={`/product/${item.slug || item._id}`}
                    className='group w-[58vw] shrink-0 snap-start sm:w-[34vw] lg:w-auto'
                  >
                    <div className='aspect-[2/3] w-full overflow-hidden bg-[#FAF9F6]'>
                      <ProductImage
                        image={primary}
                        fallbackLabel={item.name}
                        sizes='(min-width: 1024px) 18vw, 58vw'
                        imgClassName='transition-transform duration-500 group-hover:scale-[1.03]'
                      />
                    </div>
                    <p className='mt-2.5 font-display text-xs sm:text-sm font-semibold uppercase tracking-wide text-[#171717] group-hover:underline underline-offset-4'>
                      {item.name}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Section 08 — Closing Brand Campaign */}
      <section className='relative overflow-hidden bg-[#181818] text-[#FAF9F6]'>
        <div className='relative mx-auto w-full max-w-[1600px]'>
          <div className='relative aspect-[16/9] w-full overflow-hidden md:aspect-auto md:h-[72vh] md:min-h-[480px] md:max-h-[680px]'>
            <ProductImage
              image={crewCarPhoto}
              fallbackLabel='WEAR YOUR VIBE'
              tone='dark'
              sizes='100vw'
            />
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 hidden md:block bg-gradient-to-t from-[#181818]/90 via-[#181818]/30 to-transparent'
            />
          </div>

          <div className='relative bg-[#181818] px-4 py-10 text-center md:absolute md:inset-x-0 md:bottom-0 md:bg-transparent md:px-10 md:pb-12 md:pt-16'>
            <div className='mx-auto max-w-[1400px] space-y-3'>
              <h2 className='font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-[#FAF9F6]'>
                WEAR YOUR VIBE.
              </h2>
              <p className='text-sm sm:text-base text-[#FAF9F6]/85'>
                Your style. Your rules. Your SWAGGIN.
              </p>
              <div className='pt-2 flex justify-center'>
                <Link
                  to='/shop'
                  className='inline-flex items-center justify-center gap-2.5 bg-[#FAF9F6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#181818] transition-colors hover:bg-[#E5E5E5]'
                >
                  SHOP THE COLLECTION
                  <ArrowRight className='h-4 w-4' />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutScreen;
