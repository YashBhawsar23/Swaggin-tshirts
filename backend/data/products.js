const defaultSizeChart = [
  { size: 'S', chestInches: 42, shoulderInches: 20.5, lengthInches: 27.5, sleeveInches: 9.0 },
  { size: 'M', chestInches: 44, shoulderInches: 21.5, lengthInches: 28.5, sleeveInches: 9.5 },
  { size: 'L', chestInches: 46, shoulderInches: 22.5, lengthInches: 29.5, sleeveInches: 10.0 },
  { size: 'XL', chestInches: 48, shoulderInches: 23.5, lengthInches: 30.5, sleeveInches: 10.5 },
  { size: 'XXL', chestInches: 50, shoulderInches: 24.5, lengthInches: 31.5, sleeveInches: 11.0 },
];

// Development-only sample products and sample INR pricing (in paise).
// Replace names, descriptions, pricing, and measurements with finalized brand catalog data.
const products = [
  {
    name: 'Midnight Oversized Tee',
    slug: 'midnight-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Heavyweight 240 GSM drop-shoulder tee in Jet Black & Charcoal.',
    description:
      'Cut in our signature boxy drop-shoulder silhouette. Crafted from 240 GSM combed cotton jersey with a dense ribbed crew collar and minimal tonal branding. Development placeholder product data.',
    images: [
      {
        url: '/images/products/midnight-oversized-tee-front.svg',
        alt: 'Midnight Oversized Tee — Front studio view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/midnight-oversized-tee-back.svg',
        alt: 'Midnight Oversized Tee — Back typographic detail',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/midnight-oversized-tee-detail.svg',
        alt: 'Midnight Oversized Tee — 240 GSM fabric close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 149900, // ₹1,499 sample dev price
    mrpPaise: 199900, // ₹1,999 sample dev MRP
    currency: 'INR',
    isFeatured: true,
    isActive: true,
    seoTitle: 'Midnight Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Midnight Oversized Tee from Swaggin Drop 001 — heavyweight boxy fit streetwear in INR.',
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
      { sku: 'SWG-MID-BLK-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 12, isActive: true },
      { sku: 'SWG-MID-BLK-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 18, isActive: true },
      { sku: 'SWG-MID-BLK-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 14, isActive: true },
      { sku: 'SWG-MID-BLK-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 7, isActive: true },
      { sku: 'SWG-MID-BLK-XXL', size: 'XXL', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 0, isActive: true },
      { sku: 'SWG-MID-CHR-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Charcoal', colorHex: '#323232', stock: 6, isActive: true, images: [{ url: '/images/products/midnight-oversized-tee-alt.svg', alt: 'Midnight Oversized Tee — Charcoal' }] },
      { sku: 'SWG-MID-CHR-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Charcoal', colorHex: '#323232', stock: 9, isActive: true, images: [{ url: '/images/products/midnight-oversized-tee-alt.svg', alt: 'Midnight Oversized Tee — Charcoal' }] },
      { sku: 'SWG-MID-CHR-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Charcoal', colorHex: '#323232', stock: 4, isActive: true, images: [{ url: '/images/products/midnight-oversized-tee-alt.svg', alt: 'Midnight Oversized Tee — Charcoal' }] },
      { sku: 'SWG-MID-CHR-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Charcoal', colorHex: '#323232', stock: 3, isActive: true, images: [{ url: '/images/products/midnight-oversized-tee-alt.svg', alt: 'Midnight Oversized Tee — Charcoal' }] },
    ],
  },
  {
    name: 'Sandstorm Oversized Tee',
    slug: 'sandstorm-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Earthy desert sand heavyweight tee built for warm Indian weather.',
    description:
      'Relaxed drop-shoulder proportions in a sun-washed Desert Sand palette. Breathable 240 GSM cotton engineered to hold a structured silhouette without clinging. Development placeholder product data.',
    images: [
      {
        url: '/images/products/sandstorm-oversized-tee-front.svg',
        alt: 'Sandstorm Oversized Tee — Front studio view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/sandstorm-oversized-tee-back.svg',
        alt: 'Sandstorm Oversized Tee — Back studio view',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/sandstorm-oversized-tee-detail.svg',
        alt: 'Sandstorm Oversized Tee — Fabric close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 149900, // ₹1,499 sample dev price
    mrpPaise: 189900, // ₹1,899 sample dev MRP
    currency: 'INR',
    isFeatured: true,
    isActive: true,
    seoTitle: 'Sandstorm Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Sandstorm Oversized Tee from Swaggin Drop 001 — Desert Sand & Off White oversized tees.',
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
      { sku: 'SWG-SND-DES-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Desert Sand', colorHex: '#D8CFC2', stock: 10, isActive: true },
      { sku: 'SWG-SND-DES-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Desert Sand', colorHex: '#D8CFC2', stock: 15, isActive: true },
      { sku: 'SWG-SND-DES-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Desert Sand', colorHex: '#D8CFC2', stock: 11, isActive: true },
      { sku: 'SWG-SND-DES-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Desert Sand', colorHex: '#D8CFC2', stock: 8, isActive: true },
      { sku: 'SWG-SND-OFF-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Off White', colorHex: '#F2EFE9', stock: 7, isActive: true, images: [{ url: '/images/products/sandstorm-oversized-tee-alt.svg', alt: 'Sandstorm Oversized Tee — Off White' }] },
      { sku: 'SWG-SND-OFF-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Off White', colorHex: '#F2EFE9', stock: 6, isActive: true, images: [{ url: '/images/products/sandstorm-oversized-tee-alt.svg', alt: 'Sandstorm Oversized Tee — Off White' }] },
    ],
  },
  {
    name: 'Outlier Oversized Tee',
    slug: 'outlier-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Washed Slate oversized tee with electric lime typographic accent.',
    description:
      'Designed around high-contrast minimalism: a Washed Slate base punctuated by subtle electric lime Drop 001 markings on the back and chest. Development placeholder product data.',
    images: [
      {
        url: '/images/products/outlier-oversized-tee-front.svg',
        alt: 'Outlier Oversized Tee — Front studio view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/outlier-oversized-tee-back.svg',
        alt: 'Outlier Oversized Tee — Back graphic view',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/outlier-oversized-tee-detail.svg',
        alt: 'Outlier Oversized Tee — Fabric weave close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 169900, // ₹1,699 sample dev price
    mrpPaise: 219900, // ₹2,199 sample dev MRP
    currency: 'INR',
    isFeatured: true,
    isActive: true,
    seoTitle: 'Outlier Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Outlier Oversized Tee from Swaggin Drop 001 in Washed Slate.',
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
      { sku: 'SWG-OUT-SLT-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Washed Slate', colorHex: '#2C3034', stock: 9, isActive: true },
      { sku: 'SWG-OUT-SLT-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Washed Slate', colorHex: '#2C3034', stock: 14, isActive: true },
      { sku: 'SWG-OUT-SLT-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Washed Slate', colorHex: '#2C3034', stock: 10, isActive: true },
      { sku: 'SWG-OUT-SLT-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Washed Slate', colorHex: '#2C3034', stock: 4, isActive: true },
    ],
  },
  {
    name: 'Urban Drift Oversized Tee',
    slug: 'urban-drift-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Muted Olive utility streetwear tee with architectural drop shoulders.',
    description:
      'Built for daily urban layering in a Muted Olive tone. Features wide drop shoulders, clean twin-needle hem stitching, and structured 240 GSM jersey drape. Development placeholder product data.',
    images: [
      {
        url: '/images/products/urban-drift-oversized-tee-front.svg',
        alt: 'Urban Drift Oversized Tee — Front studio view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/urban-drift-oversized-tee-back.svg',
        alt: 'Urban Drift Oversized Tee — Back studio view',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/urban-drift-oversized-tee-detail.svg',
        alt: 'Urban Drift Oversized Tee — Fabric close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 159900, // ₹1,599 sample dev price
    mrpPaise: 199900, // ₹1,999 sample dev MRP
    currency: 'INR',
    isFeatured: false,
    isActive: true,
    seoTitle: 'Urban Drift Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Urban Drift Oversized Tee in Muted Olive & Jet Black from Swaggin.',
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
      { sku: 'SWG-URB-OLV-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Muted Olive', colorHex: '#4B5343', stock: 8, isActive: true },
      { sku: 'SWG-URB-OLV-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Muted Olive', colorHex: '#4B5343', stock: 12, isActive: true },
      { sku: 'SWG-URB-OLV-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Muted Olive', colorHex: '#4B5343', stock: 9, isActive: true },
      { sku: 'SWG-URB-OLV-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Muted Olive', colorHex: '#4B5343', stock: 5, isActive: true },
      { sku: 'SWG-URB-BLK-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 6, isActive: true, images: [{ url: '/images/products/urban-drift-oversized-tee-alt.svg', alt: 'Urban Drift Oversized Tee — Jet Black' }] },
      { sku: 'SWG-URB-BLK-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 3, isActive: true, images: [{ url: '/images/products/urban-drift-oversized-tee-alt.svg', alt: 'Urban Drift Oversized Tee — Jet Black' }] },
    ],
  },
  {
    name: 'Rebel Oversized Tee',
    slug: 'rebel-oversized-tee',
    brand: 'Swaggin',
    productType: 'apparel',
    shortDescription: 'Raw Bone heavy cotton tee with crisp black statement back print.',
    description:
      'Minimalist front presence balanced by a bold Drop 001 back graphic on Raw Bone heavyweight cotton. Designed for an effortless oversized fit. Development placeholder product data.',
    images: [
      {
        url: '/images/products/rebel-oversized-tee-front.svg',
        alt: 'Rebel Oversized Tee — Front studio view',
        isPrimary: true,
        sortOrder: 0,
      },
      {
        url: '/images/products/rebel-oversized-tee-back.svg',
        alt: 'Rebel Oversized Tee — Back graphic view',
        isPrimary: false,
        sortOrder: 1,
      },
      {
        url: '/images/products/rebel-oversized-tee-detail.svg',
        alt: 'Rebel Oversized Tee — Fabric close-up',
        isPrimary: false,
        sortOrder: 2,
      },
    ],
    sellingPricePaise: 159900, // ₹1,599 sample dev price
    mrpPaise: 199900, // ₹1,999 sample dev MRP
    currency: 'INR',
    isFeatured: true,
    isActive: true,
    seoTitle: 'Rebel Oversized Tee | Swaggin Drop 001',
    seoDescription:
      'Shop the Rebel Oversized Tee in Raw Bone from Swaggin Drop 001.',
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
      { sku: 'SWG-REB-BON-XS', size: 'XS', sizeSystem: 'APPAREL', colorName: 'Raw Bone', colorHex: '#EAE5DC', stock: 5, isActive: true },
      { sku: 'SWG-REB-BON-S', size: 'S', sizeSystem: 'APPAREL', colorName: 'Raw Bone', colorHex: '#EAE5DC', stock: 11, isActive: true },
      { sku: 'SWG-REB-BON-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Raw Bone', colorHex: '#EAE5DC', stock: 16, isActive: true },
      { sku: 'SWG-REB-BON-L', size: 'L', sizeSystem: 'APPAREL', colorName: 'Raw Bone', colorHex: '#EAE5DC', stock: 10, isActive: true },
      { sku: 'SWG-REB-BON-XL', size: 'XL', sizeSystem: 'APPAREL', colorName: 'Raw Bone', colorHex: '#EAE5DC', stock: 6, isActive: true },
    ],
  },
];

export default products;
