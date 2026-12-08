import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import ProductImage from './ProductImage';
import { resolveProductCardImages } from '../config/imageConfig';
import { formatINR } from '../utils/currency';

const CampaignBanner = ({
  variant = 'hero',
  desktopImage,
  mobileImage,
  image,
  overlayClass = '',
  eyebrow,
  title,
  subtitle,
  primaryCta,
  layout = 'split',
  alignment = 'left',
  orientation = 'landscape',
  hotspots = [],
  products = [],
}) => {
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setHeroVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!activeHotspotId) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveHotspotId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeHotspotId]);

  if (variant === 'hero') {
    return (
      <section className='relative overflow-hidden bg-[#181818] text-[#FAF9F6]'>
        <div className='relative mx-auto w-full max-w-[1600px]'>
          {/* Desktop crisp landscape hero (avoids upscaling past 1600px) & Mobile art-directed 16:9 */}
          <div className='relative aspect-[16/9] w-full overflow-hidden md:aspect-auto md:h-[76vh] md:min-h-[520px] md:max-h-[680px]'>
            <ProductImage
              image={desktopImage}
              fallbackLabel='CAMPAIGN HERO'
              tone='dark'
              placeholderAlign='upper'
              priority
              fetchPriority='high'
              sizes='100vw'
            />
            {overlayClass && (
              <div
                aria-hidden='true'
                className={`pointer-events-none absolute inset-0 hidden md:block ${overlayClass}`}
              />
            )}
          </div>

          {/* Single Semantic Hero Text Overlay (Desktop overlay, Mobile compact dark panel below photo) */}
          <div className='relative bg-[#181818] px-4 py-7 text-center md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:bg-transparent md:px-10 md:pb-12 md:pt-16'>
            <div
              className={`mx-auto max-w-[1400px] transition-all duration-700 ease-out md:pointer-events-auto ${
                heroVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2'
              }`}
            >
              {eyebrow && (
                <p className='text-[11px] font-semibold uppercase tracking-[0.26em] text-[#FAF9F6]/85'>
                  {eyebrow}
                </p>
              )}
              {title && (
                <h1 className='mt-2 font-display text-[clamp(2.25rem,6.6vw,6.5rem)] font-bold uppercase leading-[0.94] tracking-tight text-[#FAF9F6]'>
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className='mx-auto mt-2.5 max-w-md text-sm sm:text-base text-[#FAF9F6]/85'>
                  {subtitle}
                </p>
              )}
              {primaryCta && (
                <div className='mt-5 md:mt-6 flex justify-center'>
                  <Link
                    to={primaryCta.to}
                    className='inline-flex items-center justify-center gap-2.5 bg-[#FAF9F6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#181818] transition-colors hover:bg-[#E5E5E5]'
                  >
                    {primaryCta.label}
                    <ArrowRight className='h-4 w-4' />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (layout === 'full-width') {
    return (
      <section className='border-y border-[#E5E5E5] bg-[#181818] text-[#FAF9F6]'>
        <div className='relative mx-auto max-w-[1920px]'>
          <div className='aspect-[16/9] lg:aspect-[21/9] max-h-[540px] w-full'>
            <ProductImage
              image={image}
              fallbackLabel='GROUP CAMPAIGN'
              tone='dark'
              sizes='100vw'
            />
          </div>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent'
          />
          <div className='absolute inset-0 flex items-end'>
            <div className='mx-auto w-full max-w-[1400px] px-4 pb-10 sm:px-6 lg:px-10'>
              {eyebrow && (
                <p className='text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]/80'>
                  {eyebrow}
                </p>
              )}
              {title && (
                <h2 className='mt-2 font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight'>
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className='mt-2 max-w-xl text-sm sm:text-base text-[#FAF9F6]/80'>
                  {subtitle}
                </p>
              )}
              {primaryCta && (
                <Link
                  to={primaryCta.to}
                  className='mt-5 inline-flex items-center gap-2 bg-[#FAF9F6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] hover:bg-[#E5E5E5]'
                >
                  {primaryCta.label}
                  <ArrowRight className='h-4 w-4' />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Split editorial campaign + Interactive Shop the Look
  const imageAspect =
    orientation === 'portrait'
      ? 'aspect-[4/5]'
      : 'aspect-[16/9]';
  const imageRight = alignment === 'right';

  const resolvedHotspots = hotspots.map((spot) => {
    const matched = products.find((p) => p.slug === spot.slug);
    const thumb = matched ? resolveProductCardImages(matched).primary : null;
    return {
      ...spot,
      product: matched || null,
      name: matched?.name || spot.fallbackName,
      pricePaise: matched?.sellingPricePaise || null,
      href: `/product/${matched?.slug || spot.slug}`,
      thumb,
    };
  });

  const activeSpot =
    resolvedHotspots.find((h) => h.id === activeHotspotId) || null;

  const previewPositionStyle = activeSpot
    ? activeSpot.x < 35
      ? { left: '12px' }
      : activeSpot.x > 65
        ? { right: '12px' }
        : { left: `${activeSpot.x}%`, transform: 'translateX(-50%)' }
    : undefined;

  return (
    <section className='border-y border-[#E5E5E5] bg-[#F0EEE9]'>
      <div className='mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-24'>
        {/* ~60% Photography + Restrained Interactive Shop the Look */}
        <div
          className={`lg:col-span-7 ${imageRight ? 'lg:order-2' : 'lg:order-1'}`}
        >
          <div
            className={`relative w-full overflow-hidden bg-[#E5E5E5] ${imageAspect}`}
          >
            <div
              className='h-full w-full'
              onClick={() => activeHotspotId && setActiveHotspotId(null)}
            >
              <ProductImage
                image={image}
                fallbackLabel='GROUP CAMPAIGN'
                sizes='(min-width: 1280px) 780px, (min-width: 1024px) 58vw, 100vw'
              />
            </div>

            {/* Interactive Hotspots (Desktop & Tablet >= sm) */}
            {resolvedHotspots.length > 0 && (
              <div className='hidden sm:block'>
                {resolvedHotspots.map((spot, idx) => {
                  const isActive = spot.id === activeHotspotId;
                  return (
                    <button
                      key={spot.id}
                      type='button'
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHotspotId(isActive ? null : spot.id);
                      }}
                      aria-label={`Shop ${spot.name} — ${spot.colour} (${idx + 1} of ${resolvedHotspots.length})`}
                      aria-expanded={isActive}
                      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                      className='group/pin absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181818]'
                    >
                      <span
                        className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-transform duration-200 ${
                          isActive
                            ? 'scale-125 border-[#FAF9F6] bg-[#181818]'
                            : 'border-[#181818] bg-[#FAF9F6]/90 group-hover/pin:scale-110'
                        }`}
                      >
                        <span
                          className={`h-1 w-1 rounded-full ${
                            isActive ? 'bg-[#FAF9F6]' : 'bg-[#181818]'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}

                {/* Compact Floating Product Preview Card */}
                {activeSpot && (
                  <div
                    role='region'
                    aria-label={`${activeSpot.name} preview`}
                    style={previewPositionStyle}
                    className='absolute bottom-3 z-20 flex w-64 items-center gap-3 border border-[#181818] bg-[#FAF9F6] p-2.5 shadow-sm'
                  >
                    <Link
                      to={activeSpot.href}
                      className='block aspect-[2/3] w-12 shrink-0 overflow-hidden bg-[#F0EEE9]'
                    >
                      {activeSpot.thumb && (
                        <ProductImage
                          image={activeSpot.thumb}
                          fallbackLabel={activeSpot.name}
                          sizes='48px'
                        />
                      )}
                    </Link>

                    <div className='min-w-0 flex-1'>
                      <p className='text-[10px] uppercase tracking-[0.12em] text-[#737373]'>
                        {activeSpot.colour}
                      </p>
                      <Link
                        to={activeSpot.href}
                        className='block truncate font-display text-xs font-semibold uppercase text-[#171717] hover:underline'
                      >
                        {activeSpot.name}
                      </Link>
                      {activeSpot.pricePaise !== null && (
                        <p className='mt-0.5 text-xs font-semibold text-[#171717]'>
                          {formatINR(activeSpot.pricePaise)}
                        </p>
                      )}
                      <Link
                        to={activeSpot.href}
                        className='mt-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717] underline underline-offset-4'
                      >
                        View Piece
                        <ArrowRight className='h-3 w-3' />
                      </Link>
                    </div>

                    <button
                      type='button'
                      onClick={() => setActiveHotspotId(null)}
                      aria-label='Close product preview'
                      className='self-start p-0.5 text-[#737373] hover:text-[#171717]'
                    >
                      <X className='h-3.5 w-3.5' />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Compact Shop the Look Selector (< sm) */}
          {resolvedHotspots.length > 0 && (
            <div className='mt-3 space-y-2.5 sm:hidden'>
              <p className='text-[10px] font-semibold uppercase tracking-[0.18em] text-[#737373]'>
                Shop the Look ({resolvedHotspots.length} Pieces)
              </p>
              <div className='flex gap-2 overflow-x-auto pb-1'>
                {resolvedHotspots.map((spot) => {
                  const isActive = spot.id === activeHotspotId;
                  return (
                    <button
                      key={spot.id}
                      type='button'
                      onClick={() =>
                        setActiveHotspotId(isActive ? null : spot.id)
                      }
                      aria-pressed={isActive}
                      className={`shrink-0 border px-3 py-2 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors ${
                        isActive
                          ? 'border-[#181818] bg-[#181818] text-[#FAF9F6]'
                          : 'border-[#D4D4D4] bg-[#FAF9F6] text-[#171717]'
                      }`}
                    >
                      {spot.colour}
                    </button>
                  );
                })}
              </div>

              {activeSpot && (
                <div className='flex items-center gap-3 border border-[#181818] bg-[#FAF9F6] p-2.5'>
                  <Link
                    to={activeSpot.href}
                    className='block aspect-[2/3] w-12 shrink-0 overflow-hidden bg-[#F0EEE9]'
                  >
                    {activeSpot.thumb && (
                      <ProductImage
                        image={activeSpot.thumb}
                        fallbackLabel={activeSpot.name}
                        sizes='48px'
                      />
                    )}
                  </Link>
                  <div className='min-w-0 flex-1'>
                    <Link
                      to={activeSpot.href}
                      className='block truncate font-display text-xs font-semibold uppercase text-[#171717]'
                    >
                      {activeSpot.name}
                    </Link>
                    {activeSpot.pricePaise !== null && (
                      <p className='mt-0.5 text-xs font-semibold text-[#171717]'>
                        {formatINR(activeSpot.pricePaise)}
                      </p>
                    )}
                    <Link
                      to={activeSpot.href}
                      className='mt-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717] underline underline-offset-4'
                    >
                      Shop Piece
                      <ArrowRight className='h-3 w-3' />
                    </Link>
                  </div>
                  <button
                    type='button'
                    onClick={() => setActiveHotspotId(null)}
                    aria-label='Close product preview'
                    className='self-start p-1 text-[#737373]'
                  >
                    <X className='h-3.5 w-3.5' />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ~40% Editorial Content */}
        <div
          className={`lg:col-span-5 space-y-5 ${
            imageRight ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-4'
          }`}
        >
          {eyebrow && (
            <span className='inline-block border border-[#171717]/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#171717]'>
              {eyebrow}
            </span>
          )}
          {title && (
            <h2 className='font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-[#171717]'>
              {title}
            </h2>
          )}
          {subtitle && (
            <p className='text-sm sm:text-base text-[#737373] leading-relaxed'>
              {subtitle}
            </p>
          )}
          {resolvedHotspots.length > 0 && (
            <p className='hidden sm:block text-[11px] uppercase tracking-[0.14em] text-[#737373]'>
              Select any pin on the photograph to preview and shop that piece.
            </p>
          )}
          {primaryCta && (
            <div className='pt-1'>
              <Link
                to={primaryCta.to}
                className='inline-flex items-center gap-2 bg-[#171717] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#2a2a2a]'
              >
                {primaryCta.label}
                <ArrowRight className='h-4 w-4' />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CampaignBanner;
