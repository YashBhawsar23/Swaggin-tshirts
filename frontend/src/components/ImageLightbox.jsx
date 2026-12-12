import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import ProductImage from './ProductImage';
import { ROLE_LABELS } from '../config/imageConfig';

const ImageLightbox = ({
  images = [],
  activeIndex = 0,
  isOpen = false,
  onClose,
  onSelectIndex,
  productName = '',
}) => {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        onSelectIndex((activeIndex - 1 + images.length) % images.length);
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        onSelectIndex((activeIndex + 1) % images.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, images.length, onClose, onSelectIndex]);

  if (!isOpen || images.length === 0) return null;

  const current = images[activeIndex] || images[0];
  const roleLabel =
    ROLE_LABELS[current.role] || current.placeholderLabel || 'Photograph';

  return (
    <div
      className='fixed inset-0 z-50 flex flex-col bg-[#171717]/95 text-[#FAF9F6]'
      role='dialog'
      aria-modal='true'
      aria-label={`${productName || 'Swaggin'} full-screen image viewer`}
    >
      {/* Top Bar */}
      <div className='flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6'>
        <div className='flex items-center gap-3'>
          <span className='text-xs font-semibold uppercase tracking-[0.16em] text-[#C6F432]'>
            {activeIndex + 1} / {images.length}
          </span>
          <span className='text-xs uppercase tracking-[0.14em] text-[#FAF9F6]/80'>
            {roleLabel}
          </span>
        </div>

        <div className='flex items-center gap-2'>
          {current?.src && (
            <button
              type='button'
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              className='inline-flex min-h-[44px] items-center gap-1.5 border border-white/20 px-3.5 py-2 text-xs uppercase tracking-wider hover:border-white'
            >
              {zoomed ? (
                <>
                  <ZoomOut className='h-3.5 w-3.5' />
                  Reset
                </>
              ) : (
                <>
                  <ZoomIn className='h-3.5 w-3.5' />
                  Zoom
                </>
              )}
            </button>
          )}
          <button
            type='button'
            onClick={onClose}
            aria-label='Close image viewer'
            className='flex h-11 w-11 items-center justify-center text-[#FAF9F6] hover:text-[#C6F432]'
          >
            <X className='h-5 w-5' />
          </button>
        </div>
      </div>

      {/* Stage */}
      <div className='relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8'>
        <div
          className={`transition-transform duration-300 ${
            zoomed
              ? 'scale-150 sm:scale-175 cursor-zoom-out'
              : 'max-h-[78vh] w-full max-w-2xl cursor-zoom-in'
          }`}
          onClick={() => current?.src && setZoomed((z) => !z)}
        >
          <div className='aspect-[2/3] max-h-[78vh] mx-auto overflow-hidden'>
            <ProductImage
              image={{ ...current, objectFit: 'contain' }}
              fallbackLabel={current.placeholderLabel || roleLabel}
              fallbackSublabel={current.placeholderSublabel}
              tone='dark'
              priority
              sizes='95vw'
            />
          </div>
        </div>

        {images.length > 1 && (
          <>
            <button
              type='button'
              onClick={() =>
                onSelectIndex((activeIndex - 1 + images.length) % images.length)
              }
              aria-label='Previous photograph'
              className='fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center border border-white/20 bg-[#171717]/80 text-[#FAF9F6] hover:border-white'
            >
              <ChevronLeft className='h-5 w-5' />
            </button>
            <button
              type='button'
              onClick={() => onSelectIndex((activeIndex + 1) % images.length)}
              aria-label='Next photograph'
              className='fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center border border-white/20 bg-[#171717]/80 text-[#FAF9F6] hover:border-white'
            >
              <ChevronRight className='h-5 w-5' />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ImageLightbox;
