import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import ProductImage from './ProductImage';
import ImageLightbox from './ImageLightbox';

const LookbookFigure = ({
  item,
  idx,
  aspectClass,
  stretchHeightClass = '',
  sizes,
  onOpen,
}) => (
  <figure className={`group relative flex flex-col ${stretchHeightClass ? 'h-full' : ''}`}>
    <div
      className={`relative w-full overflow-hidden bg-[#F0EEE9] ${aspectClass} ${stretchHeightClass}`}
    >
      <ProductImage
        image={item}
        fallbackLabel={item.placeholderLabel}
        sizes={sizes}
        imgClassName='transition-transform duration-500 group-hover:scale-[1.02]'
      />

      {item.src && (
        <button
          type='button'
          onClick={() => onOpen(idx)}
          aria-label={`View ${item.caption || item.placeholderLabel} in full screen`}
          className='absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-white/90 text-[#171717] opacity-85 transition-opacity md:opacity-0 md:group-hover:opacity-100 focus:opacity-100'
        >
          <Maximize2 className='h-3.5 w-3.5' />
        </button>
      )}
    </div>

    {item.caption && (
      <figcaption className='mt-2.5 text-[10px] sm:text-[11px] font-medium uppercase leading-snug tracking-[0.08em] sm:tracking-[0.12em] text-[#171717]'>
        {item.caption}
      </figcaption>
    )}
  </figure>
);

const LookbookGallery = ({ items = [] }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!items || items.length === 0) return null;

  const openAt = (idx) => {
    setActiveIndex(idx);
    setLightboxOpen(true);
  };

  const [fullBody, lifestyle, detail, crew, seated] = items;

  return (
    <section className='mx-auto max-w-[1400px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-24'>
      <div className='flex flex-col gap-3 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[#595959]'>
            LOOKBOOK // DROP 001
          </p>
          <h2 className='mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#171717]'>
            STREETWEAR EDITORIAL.
          </h2>
        </div>
        <p className='max-w-md text-sm text-[#595959]'>
          Full-body silhouettes, street culture, everyday movement, and the
          details that define DROP 001.
        </p>
      </div>

      {/* Asymmetric Magazine Grid: Left 40% tall portrait spanning 2 rows; Right 60% 2x2 adapted to natural compositions */}
      <div className='mt-8 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12 lg:gap-5 lg:items-stretch'>
        {fullBody && (
          <div className='lg:col-span-5'>
            <LookbookFigure
              item={fullBody}
              idx={0}
              stretchHeightClass='lg:flex-1 lg:aspect-auto'
              aspectClass='aspect-[3/4]'
              sizes='(min-width: 1024px) 40vw, 100vw'
              onOpen={openAt}
            />
          </div>
        )}

        <div className='flex flex-col gap-4 sm:gap-5 lg:col-span-7'>
          {/* Row 1: Vertical Lifestyle & Print/Stitch Detail */}
          <div className='grid grid-cols-2 gap-3.5 sm:gap-5'>
            {lifestyle && (
              <LookbookFigure
                item={lifestyle}
                idx={1}
                aspectClass='aspect-[4/5]'
                sizes='(min-width: 1024px) 28vw, 50vw'
                onOpen={openAt}
              />
            )}
            {detail && (
              <LookbookFigure
                item={detail}
                idx={2}
                aspectClass='aspect-[4/5]'
                sizes='(min-width: 1024px) 28vw, 50vw'
                onOpen={openAt}
              />
            )}
          </div>

          {/* Row 2: Wide Landscape Crew Frame (16:10 preserved) + Studio Seated matched cleanly in height */}
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-12 sm:gap-5 sm:items-stretch'>
            {crew && (
              <div className='sm:col-span-7'>
                <LookbookFigure
                  item={crew}
                  idx={3}
                  aspectClass='aspect-[16/9] sm:aspect-[16/10]'
                  sizes='(min-width: 1024px) 36vw, 100vw'
                  onOpen={openAt}
                />
              </div>
            )}
            {seated && (
              <div className='sm:col-span-5'>
                <LookbookFigure
                  item={seated}
                  idx={4}
                  aspectClass='aspect-[4/5] sm:aspect-[11/10]'
                  sizes='(min-width: 1024px) 24vw, 100vw'
                  onOpen={openAt}
                />
              </div>
            )}
          </div>
        </div>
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
