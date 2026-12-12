import { useState, useRef, useEffect } from 'react';
import { Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductImage from './ProductImage';
import ImageLightbox from './ImageLightbox';
import { ROLE_LABELS } from '../config/imageConfig';

const ProductImageGallery = ({ images = [], productName = '' }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const mobileTrackRef = useRef(null);

  useEffect(() => {
    setActiveIndex(0);
    if (typeof mobileTrackRef.current?.scrollTo === 'function') {
      mobileTrackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    } else if (mobileTrackRef.current) {
      mobileTrackRef.current.scrollLeft = 0;
    }
  }, [productName]);

  const safeImages = images.length > 0 ? images : [{ id: 'fallback', src: null }];
  const clampedIndex = Math.min(activeIndex, safeImages.length - 1);
  const activeImage = safeImages[clampedIndex];
  const activeCaption =
    ROLE_LABELS[activeImage?.role] ||
    activeImage?.placeholderLabel ||
    `View ${clampedIndex + 1}`;

  const handleSelect = (idx) => {
    setActiveIndex(idx);
    if (mobileTrackRef.current) {
      const width = mobileTrackRef.current.clientWidth;
      if (typeof mobileTrackRef.current.scrollTo === 'function') {
        mobileTrackRef.current.scrollTo({
          left: width * idx,
          behavior: 'smooth',
        });
      } else {
        mobileTrackRef.current.scrollLeft = width * idx;
      }
    }
  };

  const handleMobileScroll = () => {
    if (!mobileTrackRef.current) return;
    const { scrollLeft, clientWidth } = mobileTrackRef.current;
    if (clientWidth > 0) {
      const idx = Math.round(scrollLeft / clientWidth);
      if (idx !== activeIndex && idx >= 0 && idx < safeImages.length) {
        setActiveIndex(idx);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (safeImages.length <= 1) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      handleSelect((clampedIndex - 1 + safeImages.length) % safeImages.length);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      handleSelect((clampedIndex + 1) % safeImages.length);
    }
  };

  return (
    <div
      className='focus:outline-none'
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label={`${productName} photography gallery`}
    >
      {/* Mobile Swipeable Gallery + Mini Thumbnails (< lg) */}
      <div className='lg:hidden'>
        <div className='relative border border-[#E5E5E5]'>
          <div
            ref={mobileTrackRef}
            onScroll={handleMobileScroll}
            className='flex w-full snap-x snap-mandatory overflow-x-auto scroll-smooth'
            style={{ scrollbarWidth: 'none' }}
          >
            {safeImages.map((img, idx) => (
              <div
                key={img.id || idx}
                className='relative aspect-[2/3] w-full shrink-0 snap-center bg-[#ECE9E2]'
                onClick={() => {
                  setActiveIndex(idx);
                  setLightboxOpen(true);
                }}
              >
                <ProductImage
                  image={img}
                  fallbackLabel={
                    img.placeholderLabel ||
                    ROLE_LABELS[img.role] ||
                    'PRODUCT VIEW'
                  }
                  priority={idx === 0}
                  sizes='100vw'
                />
              </div>
            ))}
          </div>

          <button
            type='button'
            onClick={() => setLightboxOpen(true)}
            aria-label='Enlarge product photograph'
            className='absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center border border-[#E5E5E5] bg-white/90 text-[#171717]'
          >
            <Maximize2 className='h-4 w-4' />
          </button>
        </div>

        {safeImages.length > 1 && (
          <div className='mt-3 space-y-2.5'>
            <div className='flex items-center justify-between px-0.5'>
              <span className='text-[11px] uppercase tracking-[0.14em] text-[#595959]'>
                {activeCaption}
              </span>
              <span className='text-[11px] font-medium tabular-nums text-[#595959]'>
                {clampedIndex + 1} / {safeImages.length}
              </span>
            </div>

            <div
              className={
                safeImages.length <= 6
                  ? 'grid grid-cols-6 gap-1.5 sm:gap-2'
                  : 'flex gap-2 overflow-x-auto pb-1'
              }
              role='tablist'
            >
              {safeImages.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type='button'
                  role='tab'
                  aria-selected={idx === clampedIndex}
                  aria-label={`View photograph ${idx + 1}`}
                  onClick={() => handleSelect(idx)}
                  className={`relative aspect-[2/3] overflow-hidden border bg-[#ECE9E2] transition-all ${
                    safeImages.length <= 6 ? 'w-full' : 'w-12 shrink-0'
                  } ${
                    idx === clampedIndex
                      ? 'border-[#171717] ring-1 ring-[#171717] opacity-100'
                      : 'border-[#E5E5E5] opacity-65'
                  }`}
                >
                  <ProductImage
                    image={img}
                    fallbackLabel={String(idx + 1)}
                    sizes='48px'
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Spotlight Viewer + Vertical Thumbnail Rail (>= lg) */}
      <div className='hidden lg:flex lg:items-start lg:gap-4'>
        {safeImages.length > 1 && (
          <div
            className='flex w-[72px] shrink-0 flex-col gap-2.5'
            role='tablist'
            aria-label={`${productName} image thumbnails`}
          >
            {safeImages.map((img, idx) => {
              const roleCaption =
                ROLE_LABELS[img.role] || img.placeholderLabel || `View ${idx + 1}`;
              const isSelected = idx === clampedIndex;
              return (
                <button
                  key={img.id || idx}
                  type='button'
                  role='tab'
                  aria-selected={isSelected}
                  aria-label={`Select ${roleCaption} (${idx + 1} of ${safeImages.length})`}
                  onClick={() => handleSelect(idx)}
                  className={`relative aspect-[2/3] w-full overflow-hidden border bg-[#ECE9E2] transition-all ${
                    isSelected
                      ? 'border-[#171717] ring-1 ring-[#171717] opacity-100'
                      : 'border-[#E5E5E5] opacity-65 hover:border-[#737373] hover:opacity-100'
                  }`}
                >
                  <ProductImage
                    image={img}
                    fallbackLabel={String(idx + 1)}
                    sizes='72px'
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className='min-w-0 flex-1'>
          <div className='group relative mx-auto aspect-[2/3] h-[min(76vh,684px)] w-auto max-w-full overflow-hidden border border-[#E5E5E5] bg-[#ECE9E2]'>
            <button
              type='button'
              onClick={() => setLightboxOpen(true)}
              aria-label={`Open full-screen image viewer — ${activeCaption}`}
              className='block h-full w-full cursor-zoom-in text-left'
            >
              <ProductImage
                image={activeImage}
                fallbackLabel={activeImage?.placeholderLabel || activeCaption}
                priority
                sizes='(min-width: 1024px) 460px, 100vw'
                imgClassName='transition-transform duration-500 group-hover:scale-[1.015]'
              />
            </button>

            <span
              aria-hidden='true'
              className='pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center border border-[#E5E5E5] bg-white/90 text-[#171717] opacity-0 transition-opacity duration-200 group-hover:opacity-100'
            >
              <Maximize2 className='h-4 w-4' />
            </span>

            {safeImages.length > 1 && (
              <>
                <button
                  type='button'
                  onClick={() =>
                    handleSelect(
                      (clampedIndex - 1 + safeImages.length) % safeImages.length
                    )
                  }
                  aria-label='Previous product photograph'
                  className='absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-[#E5E5E5] bg-white/90 text-[#171717] opacity-0 transition-opacity duration-200 hover:bg-white group-hover:opacity-100'
                >
                  <ChevronLeft className='h-4 w-4' />
                </button>
                <button
                  type='button'
                  onClick={() =>
                    handleSelect((clampedIndex + 1) % safeImages.length)
                  }
                  aria-label='Next product photograph'
                  className='absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-[#E5E5E5] bg-white/90 text-[#171717] opacity-0 transition-opacity duration-200 hover:bg-white group-hover:opacity-100'
                >
                  <ChevronRight className='h-4 w-4' />
                </button>
              </>
            )}
          </div>

          <div className='mx-auto mt-2.5 flex max-w-[456px] items-center justify-between px-0.5 text-[11px] uppercase tracking-[0.14em] text-[#737373]'>
            <span>{activeCaption}</span>
            {safeImages.length > 1 && (
              <span className='tabular-nums'>
                {clampedIndex + 1} / {safeImages.length}
              </span>
            )}
          </div>
        </div>
      </div>

      <ImageLightbox
        images={safeImages}
        activeIndex={clampedIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onSelectIndex={handleSelect}
        productName={productName}
      />
    </div>
  );
};

export default ProductImageGallery;
