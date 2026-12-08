import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import ProductImage from './ProductImage';
import ImageLightbox from './ImageLightbox';

const LookbookGallery = ({ items = [] }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!items || items.length === 0) return null;

  return (
    <section className='mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8'>
      <div className='flex flex-col gap-3 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#737373]'>
            Lookbook // Drop 001
          </p>
          <h2 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
            STREETWEAR EDITORIAL.
          </h2>
        </div>
        <p className='max-w-md text-sm text-[#737373]'>
          Full-body silhouettes, urban movement, group frames, and close-up
          fabric studies.
        </p>
      </div>

      {/* Balanced editorial magazine grid: 2 cols mobile, 12-col aligned mosaic desktop */}
      <div className='mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-12 lg:gap-5'>
        {items.map((item, idx) => {
          const isFirst = idx === 0;
          const spanClass = isFirst
            ? 'col-span-2 md:col-span-6 lg:col-span-5 lg:row-span-2'
            : idx === 1 || idx === 2
              ? 'col-span-1 md:col-span-3 lg:col-span-3'
              : idx === 3
                ? 'col-span-2 md:col-span-7 lg:col-span-4'
                : 'col-span-2 md:col-span-5 lg:col-span-3';

          const heightClass = isFirst
            ? 'aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[500px]'
            : 'aspect-[4/5] lg:aspect-auto lg:h-[240px]';

          return (
            <figure
              key={item.id || idx}
              className={`group relative flex flex-col overflow-hidden ${spanClass}`}
            >
              <div className={`relative w-full overflow-hidden ${heightClass}`}>
                <ProductImage
                  image={item}
                  fallbackLabel={item.placeholderLabel}
                  sizes='(max-width: 767px) 50vw, 33vw'
                  imgClassName='transition-transform duration-500 group-hover:scale-[1.02]'
                />

                {item.src && (
                  <button
                    type='button'
                    onClick={() => {
                      setActiveIndex(idx);
                      setLightboxOpen(true);
                    }}
                    aria-label={`View ${item.caption || item.placeholderLabel} in full screen`}
                    className='absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-[#E5E5E5] bg-white/90 text-[#171717] opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100'
                  >
                    <Maximize2 className='h-3.5 w-3.5' />
                  </button>
                )}
              </div>

              {item.caption && (
                <figcaption className='mt-2 flex items-center justify-between text-[11px] text-[#737373]'>
                  <span className='font-medium uppercase tracking-[0.1em] text-[#171717] truncate'>
                    {item.caption}
                  </span>
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>

      <ImageLightbox
        images={items}
        activeIndex={activeIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onSelectIndex={setActiveIndex}
        productName='Swaggin Lookbook'
      />
    </section>
  );
};

export default LookbookGallery;
