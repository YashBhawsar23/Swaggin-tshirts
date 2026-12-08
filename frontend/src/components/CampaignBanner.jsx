import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductImage from './ProductImage';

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
  secondaryCta,
  layout = 'split',
  alignment = 'left',
  orientation = 'landscape',
}) => {
  if (variant === 'hero') {
    return (
      <section className='relative overflow-hidden bg-[#171717] text-[#FAF9F6]'>
        {/* Desktop Split Editorial Hero (>= md) — preserves full 2:3 crew portrait without head/shirt cropping */}
        <div className='hidden md:block'>
          <div className='mx-auto grid max-w-7xl grid-cols-12 items-center gap-10 px-6 py-10 lg:px-8 lg:py-12'>
            <div className='col-span-6 lg:col-span-7 space-y-5'>
              {eyebrow && (
                <span className='inline-block border border-[#FAF9F6]/25 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]'>
                  {eyebrow}
                </span>
              )}
              {title && (
                <h1 className='font-display text-5xl lg:text-6xl xl:text-7xl font-bold uppercase tracking-tight text-[#FAF9F6]'>
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className='max-w-md text-base text-[#FAF9F6]/80'>
                  {subtitle}
                </p>
              )}
              {(primaryCta || secondaryCta) && (
                <div className='pt-2 flex flex-wrap items-center gap-3'>
                  {primaryCta && (
                    <Link
                      to={primaryCta.to}
                      className='inline-flex items-center justify-center gap-2.5 bg-[#FAF9F6] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] transition-colors hover:bg-[#E5E5E5]'
                    >
                      {primaryCta.label}
                      <ArrowRight className='h-4 w-4' />
                    </Link>
                  )}
                  {secondaryCta && (
                    <Link
                      to={secondaryCta.to}
                      className='inline-flex items-center justify-center border border-[#FAF9F6]/45 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:border-[#FAF9F6] hover:bg-white/10'
                    >
                      {secondaryCta.label}
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className='col-span-6 lg:col-span-5 flex justify-end'>
              <div className='aspect-[2/3] w-full max-w-[400px] lg:h-[min(74vh,620px)] lg:w-auto overflow-hidden border border-white/15 bg-[#242424]'>
                <ProductImage
                  image={desktopImage}
                  fallbackLabel='CAMPAIGN HERO'
                  tone='dark'
                  placeholderAlign='upper'
                  priority
                  sizes='(min-width: 1024px) 420px, 50vw'
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Full-Bleed 4:5 Editorial Hero (< md) */}
        <div className='relative md:hidden'>
          <div className='aspect-[4/5] max-h-[540px] w-full'>
            <ProductImage
              image={mobileImage || desktopImage}
              fallbackLabel='CAMPAIGN HERO'
              tone='dark'
              placeholderAlign='upper'
              priority
              sizes='100vw'
            />
          </div>

          {overlayClass && (
            <div
              aria-hidden='true'
              className={`pointer-events-none absolute inset-0 ${overlayClass}`}
            />
          )}

          <div className='pointer-events-none absolute inset-0 flex items-end'>
            <div className='pointer-events-auto w-full px-4 pb-7'>
              {eyebrow && (
                <span className='inline-block border border-[#FAF9F6]/30 bg-[#171717]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FAF9F6]'>
                  {eyebrow}
                </span>
              )}
              {title && (
                <h1 className='mt-2.5 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#FAF9F6]'>
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className='mt-1.5 max-w-md text-sm text-[#FAF9F6]/85'>
                  {subtitle}
                </p>
              )}
              {(primaryCta || secondaryCta) && (
                <div className='mt-4 flex flex-col items-stretch gap-2.5'>
                  {primaryCta && (
                    <Link
                      to={primaryCta.to}
                      className='inline-flex items-center justify-center gap-2.5 bg-[#FAF9F6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] transition-colors hover:bg-[#E5E5E5]'
                    >
                      {primaryCta.label}
                      <ArrowRight className='h-4 w-4' />
                    </Link>
                  )}
                  {secondaryCta && (
                    <Link
                      to={secondaryCta.to}
                      className='inline-flex items-center justify-center border border-[#FAF9F6]/45 bg-[#171717]/40 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors hover:border-[#FAF9F6]'
                    >
                      {secondaryCta.label}
                    </Link>
                  )}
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
      <section className='border-y border-[#E5E5E5] bg-[#171717] text-[#FAF9F6]'>
        <div className='relative mx-auto max-w-[1920px]'>
          <div className='aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9] max-h-[540px] w-full'>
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
            <div className='mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 lg:px-8'>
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

  // Split editorial campaign layout
  const imageAspect =
    orientation === 'portrait'
      ? 'aspect-[4/5] max-h-[480px]'
      : 'aspect-[16/10] max-h-[440px]';
  const imageRight = alignment === 'right';

  return (
    <section className='border-y border-[#E5E5E5] bg-[#F0EEE9]'>
      <div className='mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20'>
        <div
          className={`lg:col-span-6 ${imageRight ? 'lg:order-2' : 'lg:order-1'}`}
        >
          <div className={`w-full overflow-hidden ${imageAspect}`}>
            <ProductImage
              image={image}
              fallbackLabel='GROUP CAMPAIGN'
              sizes='(min-width: 1024px) 50vw, 100vw'
            />
          </div>
        </div>

        <div
          className={`lg:col-span-6 space-y-5 ${
            imageRight ? 'lg:order-1 lg:pr-8' : 'lg:order-2 lg:pl-8'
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
