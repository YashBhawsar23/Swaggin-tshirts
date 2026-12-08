import ProductImage from './ProductImage';

const ProductCardImage = ({ primaryImage, secondaryImage, productName }) => {
  const hasSecondary = Boolean(
    secondaryImage && secondaryImage.id !== primaryImage?.id
  );

  return (
    <div className='relative aspect-[2/3] w-full overflow-hidden bg-[#F0EEE9]'>
      {/* Primary Front View */}
      <div
        className={`h-full w-full transition-opacity duration-300 ${
          hasSecondary ? 'md:group-hover:opacity-0' : ''
        }`}
      >
        <ProductImage
          image={primaryImage}
          fallbackLabel='PRODUCT FRONT'
          alt={primaryImage?.alt || `${productName} — Front`}
          sizes='(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 20vw'
          imgClassName='transition-transform duration-500 md:group-hover:scale-[1.02]'
        />
      </div>

      {/* Secondary Back View on Desktop Hover */}
      {hasSecondary && (
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-300 md:block md:group-hover:opacity-100'
        >
          <ProductImage
            image={secondaryImage}
            fallbackLabel='PRODUCT BACK'
            sizes='(max-width: 1023px) 33vw, 20vw'
          />
        </div>
      )}
    </div>
  );
};

export default ProductCardImage;
