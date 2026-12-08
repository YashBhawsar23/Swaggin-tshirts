const defaultSizeChart = [
  { size: 'S', chestInches: 42, shoulderInches: 20.5, lengthInches: 27.5, sleeveInches: 9.0 },
  { size: 'M', chestInches: 44, shoulderInches: 21.5, lengthInches: 28.5, sleeveInches: 9.5 },
  { size: 'L', chestInches: 46, shoulderInches: 22.5, lengthInches: 29.5, sleeveInches: 10.0 },
  { size: 'XL', chestInches: 48, shoulderInches: 23.5, lengthInches: 30.5, sleeveInches: 10.5 },
  { size: 'XXL', chestInches: 50, shoulderInches: 24.5, lengthInches: 31.5, sleeveInches: 11.0 },
];

// Development-only sample products and sample INR pricing (in paise).
const products = [
  {
    name: 'Feel Something Oversized Tee',
    slug: 'midnight-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'More than a look. A feeling.',
    description:
      'Dark, expressive and unapologetically bold. Featuring vibrant green accents, signature SWAGGIN branding and a statement graphic that turns emotion into streetwear.',
    images: [
      {
        url: '/images/products/feel-black/front-01.webp',
        alt: 'Feel Something Oversized Tee — Black front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/feel-black/back-01.webp',
        alt: 'Feel Something Oversized Tee — Black back graphic view',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/feel-black/detail-front-01.webp',
        alt: 'Feel Something Oversized Tee — Fabric and chest branding close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 149900, // ₹1,499 sample dev price
    mrpPaise: 199900, // ₹1,999 sample dev MRP
    currency: 'INR',
    isFeatured: true,
    isActive: true,
    seoTitle: 'Feel Something Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Feel Something Oversized Tee in Black from Swaggin Drop 001 — More than a look. A feeling.',
    attributes: {
      fit: 'Oversized Boxy Fit',
      fabricComposition: '100% Combed Cotton',
      fabricGsm: 240,
      neckType: 'Thick Ribbed Crew Neck',
      sleeveType: 'Drop-Shoulder Half Sleeve',
      careInstructions:
        'Machine wash cold inside out. Do not bleach. Line dry in shade. Warm iron inside out.',
      sizeChart: defaultSizeChart,
    },
    variants: [
      { sku: 'SWG-MID-BLK-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Black', colorHex: '#171717', stock: 12, isActive: true },
      { sku: 'SWG-MID-BLK-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Black', colorHex: '#171717', stock: 18, isActive: true },
      { sku: 'SWG-MID-BLK-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Black', colorHex: '#171717', stock: 14, isActive: true },
      { sku: 'SWG-MID-BLK-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Black', colorHex: '#171717', stock: 7, isActive: true },
      { sku: 'SWG-MID-BLK-XXL', size: 'XXL', sizeSystem: 'APPAREL', colorName: 'Black', colorHex: '#171717', stock: 0, isActive: true },
    ],
  },
  {
    name: 'Silent Predator Oversized Tee',
    slug: 'sandstorm-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Move in silence. Stand out naturally.',
    description:
      'Understated tones meet untamed energy. Featuring a neutral beige colourway, contrasting blue SWAGGIN branding and a powerful panther back graphic that embodies quiet confidence.',
    images: [
      {
        url: '/images/products/panther-beige/front-01.webp',
        alt: 'Silent Predator Oversized Tee — Beige front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/panther-beige/back-01.webp',
        alt: 'Silent Predator Oversized Tee — Beige back panther print',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/panther-beige/detail-front-01.webp',
        alt: 'Silent Predator Oversized Tee — Fabric and logo close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 149900, // ₹1,499 sample dev price
    mrpPaise: 189900, // ₹1,899 sample dev MRP
    currency: 'INR',
    isFeatured: true,
    isActive: true,
    seoTitle: 'Silent Predator Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Silent Predator Oversized Tee in Beige from Swaggin Drop 001 — Move in silence. Stand out naturally.',
    attributes: {
      fit: 'Oversized Boxy Fit',
      fabricComposition: '100% Combed Cotton',
      fabricGsm: 240,
      neckType: 'Crew Neck',
      sleeveType: 'Drop-Shoulder Half Sleeve',
      careInstructions:
        'Machine wash cold with similar colours. Do not bleach. Line dry in shade.',
      sizeChart: defaultSizeChart,
    },
    variants: [
      { sku: 'SWG-SND-BGE-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Beige', colorHex: '#C5BDB3', stock: 10, isActive: true },
      { sku: 'SWG-SND-BGE-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Beige', colorHex: '#C5BDB3', stock: 15, isActive: true },
      { sku: 'SWG-SND-BGE-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Beige', colorHex: '#C5BDB3', stock: 11, isActive: true },
      { sku: 'SWG-SND-BGE-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Beige', colorHex: '#C5BDB3', stock: 8, isActive: true },
    ],
  },
  {
    name: 'Pulp Fiction Oversized Tee',
    slug: 'outlier-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Not made for the ordinary.',
    description:
      'A cinematic take on streetwear, featuring a deep navy colourway, contrasting yellow SWAGGIN branding and a bold Pulp Fiction-inspired graphic. Designed for those who refuse to blend in.',
    images: [
      {
        url: '/images/products/pulp-fiction-navy/front-01.webp',
        alt: 'Pulp Fiction Oversized Tee — Navy Blue front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/pulp-fiction-navy/back-01.webp',
        alt: 'Pulp Fiction Oversized Tee — Navy Blue back graphic view',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/pulp-fiction-navy/detail-front-01.webp',
        alt: 'Pulp Fiction Oversized Tee — Chest branding close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 169900, // ₹1,699 sample dev price
    mrpPaise: 219900, // ₹2,199 sample dev MRP
    currency: 'INR',
    isFeatured: true,
    isActive: true,
    seoTitle: 'Pulp Fiction Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Pulp Fiction Oversized Tee in Navy Blue from Swaggin Drop 001 — Not made for the ordinary.',
    attributes: {
      fit: 'Oversized Boxy Fit',
      fabricComposition: '100% Combed Cotton',
      fabricGsm: 240,
      neckType: 'Crew Neck',
      sleeveType: 'Drop-Shoulder Half Sleeve',
      careInstructions:
        'Gentle cold wash inside out. Do not iron directly over graphic print.',
      sizeChart: defaultSizeChart,
    },
    variants: [
      { sku: 'SWG-OUT-NVY-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Navy Blue', colorHex: '#1B2336', stock: 9, isActive: true },
      { sku: 'SWG-OUT-NVY-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Navy Blue', colorHex: '#1B2336', stock: 14, isActive: true },
      { sku: 'SWG-OUT-NVY-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Navy Blue', colorHex: '#1B2336', stock: 10, isActive: true },
      { sku: 'SWG-OUT-NVY-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Navy Blue', colorHex: '#1B2336', stock: 4, isActive: true },
    ],
  },
  {
    name: 'Spring Theory Oversized Tee',
    slug: 'urban-drift-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Bloom beyond ordinary.',
    description:
      'A fresh take on streetwear, featuring a soft pink colourway, signature SWAGGIN branding and a bold floral back graphic. A perfect balance of laid-back comfort and expressive style.',
    images: [
      {
        url: '/images/products/spring-pink/front-01.webp',
        alt: 'Spring Theory Oversized Tee — Pink front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/spring-pink/back-01.webp',
        alt: 'Spring Theory Oversized Tee — Pink floral back view',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/spring-pink/detail-front-01.webp',
        alt: 'Spring Theory Oversized Tee — Chest branding close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 159900, // ₹1,599 sample dev price
    mrpPaise: 199900, // ₹1,999 sample dev MRP
    currency: 'INR',
    isFeatured: false,
    isActive: true,
    seoTitle: 'Spring Theory Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Spring Theory Oversized Tee in Pink from Swaggin Drop 001 — Bloom beyond ordinary.',
    attributes: {
      fit: 'Oversized Boxy Fit',
      fabricComposition: '100% Combed Cotton',
      fabricGsm: 240,
      neckType: 'Crew Neck',
      sleeveType: 'Drop-Shoulder Half Sleeve',
      careInstructions:
        'Machine wash cold inside out. Dry flat or hang in shade.',
      sizeChart: defaultSizeChart,
    },
    variants: [
      { sku: 'SWG-URB-PNK-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Pink', colorHex: '#F2B4C6', stock: 8, isActive: true },
      { sku: 'SWG-URB-PNK-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Pink', colorHex: '#F2B4C6', stock: 12, isActive: true },
      { sku: 'SWG-URB-PNK-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Pink', colorHex: '#F2B4C6', stock: 9, isActive: true },
      { sku: 'SWG-URB-PNK-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Pink', colorHex: '#F2B4C6', stock: 5, isActive: true },
    ],
  },
  {
    name: 'Stylin’ & Profilin’ Oversized Tee',
    slug: 'rebel-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Style without permission.',
    description:
      'Clean on the front, rebellious on the back. Featuring navy SWAGGIN branding and a statement graphic inspired by contemporary street culture and unapologetic individuality.',
    images: [
      {
        url: '/images/products/white/front-01.webp',
        alt: 'Stylin’ & Profilin’ Oversized Tee — White front view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/white/back-01.webp',
        alt: 'Stylin’ & Profilin’ Oversized Tee — White back graphic view',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/white/detail-front-01.webp',
        alt: 'Stylin’ & Profilin’ Oversized Tee — Chest branding close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 159900, // ₹1,599 sample dev price
    mrpPaise: 199900, // ₹1,999 sample dev MRP
    currency: 'INR',
    isFeatured: true,
    isActive: true,
    seoTitle: 'Stylin’ & Profilin’ Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Stylin’ & Profilin’ Oversized Tee in White from Swaggin Drop 001 — Style without permission.',
    attributes: {
      fit: 'Oversized Boxy Fit',
      fabricComposition: '100% Combed Cotton',
      fabricGsm: 240,
      neckType: 'Crew Neck',
      sleeveType: 'Drop-Shoulder Half Sleeve',
      careInstructions:
        'Machine wash cold inside out. Do not tumble dry. Do not iron on print.',
      sizeChart: defaultSizeChart,
    },
    variants: [
      { sku: 'SWG-REB-WHT-XS', size: 'XS', sizeSystem: 'APPAREL', colorName: 'White', colorHex: '#F5F4F0', stock: 5, isActive: true },
      { sku: 'SWG-REB-WHT-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'White', colorHex: '#F5F4F0', stock: 11, isActive: true },
      { sku: 'SWG-REB-WHT-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'White', colorHex: '#F5F4F0', stock: 16, isActive: true },
      { sku: 'SWG-REB-WHT-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'White', colorHex: '#F5F4F0', stock: 10, isActive: true },
      { sku: 'SWG-REB-WHT-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'White', colorHex: '#F5F4F0', stock: 6, isActive: true },
    ],
  },
];

export default products;
