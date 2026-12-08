import { useState } from 'react';
import ImagePlaceholder from './ImagePlaceholder';

const ProductImage = ({
  image,
  fallbackLabel = 'PRODUCT PHOTOGRAPH',
  fallbackSublabel = '',
  tone = 'light',
  compact = false,
  placeholderAlign = 'center',
  priority = false,
  fetchPriority,
  sizes = '100vw',
  aspectClass = '',
  className = '',
  imgClassName = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!image?.src || hasError) {
    return (
      <ImagePlaceholder
        label={image?.placeholderLabel || fallbackLabel}
        sublabel={fallbackSublabel}
        tone={tone}
        compact={compact}
        align={placeholderAlign}
        aspectClass={aspectClass}
        className={className}
      />
    );
  }

  return (
    <picture className={`block h-full w-full ${aspectClass} ${className}`}>
      {image.avifSrc && (
        <source type='image/avif' srcSet={image.avifSrc} sizes={sizes} />
      )}
      {(image.webpSrcSet || image.webpSrc) && (
        <source
          type='image/webp'
          srcSet={image.webpSrcSet || image.webpSrc}
          sizes={sizes}
        />
      )}
      <img
        src={image.src}
        alt={image.alt || fallbackLabel}
        width={image.width}
        height={image.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchpriority={fetchPriority || undefined}
        decoding='async'
        onError={() => setHasError(true)}
        style={{
          objectFit: image.objectFit || 'cover',
          objectPosition: image.objectPosition || 'center top',
        }}
        className={`h-full w-full ${imgClassName}`}
      />
    </picture>
  );
};

export default ProductImage;
