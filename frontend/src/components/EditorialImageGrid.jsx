import ProductImage from './ProductImage';

const EditorialImageGrid = ({ images = [] }) => {
  if (!images || images.length === 0) return null;

  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6'>
      {images.map((img, idx) => (
        <div
          key={img.id || idx}
          className='aspect-[4/3] sm:aspect-[4/5] max-h-[420px] w-full overflow-hidden border border-[#E5E5E5] bg-[#ECE9E2]'
        >
          <ProductImage
            image={img}
            fallbackLabel={img.placeholderLabel || 'EDITORIAL STUDY'}
            sizes='(max-width: 639px) 100vw, 50vw'
          />
        </div>
      ))}
    </div>
  );
};

export default EditorialImageGrid;
