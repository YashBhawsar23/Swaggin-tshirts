export const INDIAN_STATES_AND_UTS = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const PRODUCT_TYPES = ['apparel', 'footwear'];
export const ACTIVE_PRODUCT_TYPES = ['apparel'];

export const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
export const SIZE_SYSTEMS = ['APPAREL', 'UK', 'EU'];

export const ORDER_FULFILMENT_STATUSES = [
  'Pending Payment',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Returned',
  'Refunded',
];

export const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'];

export function getStoreConfig() {
  const standardShippingPaise = Number(
    process.env.STANDARD_SHIPPING_PAISE ?? 9900
  );
  const freeShippingThresholdPaise = Number(
    process.env.FREE_SHIPPING_THRESHOLD_PAISE ?? 99900
  );
  const enableCod = process.env.ENABLE_COD === 'true';
  const codFeePaise = Number(process.env.COD_FEE_PAISE ?? 4900);
  const lowStockThreshold = Number(process.env.LOW_STOCK_THRESHOLD ?? 5);

  return {
    brandName: 'Swaggin',
    tagline: 'Wear Your Vibe.',
    currency: 'INR',
    announcement: {
      enabled: process.env.ANNOUNCEMENT_ENABLED !== 'false',
      text:
        process.env.ANNOUNCEMENT_TEXT ||
        'DROP 001 IS LIVE — COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹999',
    },
    shipping: {
      standardShippingPaise,
      freeShippingThresholdPaise,
      enableCod,
      codFeePaise,
      // Empty means no PIN allowlist restriction; configure comma-separated prefixes for restricted launch
      serviceablePinPrefixes: process.env.SERVICEABLE_PIN_PREFIXES
        ? process.env.SERVICEABLE_PIN_PREFIXES.split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    },
    payments: {
      razorpayConfigured: Boolean(
        process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
      ),
      codEnabled: enableCod,
    },
    inventory: {
      lowStockThreshold,
    },
    benefits: [
      {
        key: 'payments',
        title: 'Secure UPI & Card Checkout',
        description: 'Encrypted payments via Razorpay (UPI, cards & netbanking).',
        enabled: true,
      },
      {
        key: 'shipping',
        title: 'Pan-India Shipping',
        description: 'Complimentary standard shipping on orders above ₹999.',
        enabled: true,
      },
      {
        key: 'fit',
        title: 'Heavyweight Oversized Cuts',
        description: '240 GSM combed cotton engineered for structured drape.',
        enabled: true,
      },
      {
        key: 'returns',
        title: 'Clear Return Support',
        description: 'Request size exchanges or returns from your order history.',
        enabled: true,
      },
    ],
  };
}
