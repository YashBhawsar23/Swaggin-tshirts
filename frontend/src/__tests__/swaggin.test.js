import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { configureStore } from '@reduxjs/toolkit';
import { formatINR, calculateDiscountPercent } from '../utils/currency';
import cartReducer, {
  addToCart,
  updateCartItemQty,
  removeFromCart,
} from '../slices/cartSlice';
import wishlistReducer, {
  toggleGuestWishlistId,
  setWishlistIds,
} from '../slices/wishlistSlice';
import authReducer from '../slices/authSlice';
import { apiSlice } from '../slices/apiSlice';
import ProductCard from '../components/ProductCard';
import ProductImageGallery from '../components/ProductImageGallery';
import ShippingScreen from '../screens/ShippingScreen';
import {
  resolveProductGallery,
  resolveProductCardImages,
} from '../config/imageConfig';
import {
  sanitizeRedirectPath,
  sanitizeExternalUrl,
  safeStorageGetJson,
} from '../utils/security';

const sampleProduct = {
  _id: 'prod_1',
  name: 'Midnight Oversized Tee',
  slug: 'midnight-oversized-tee',
  sellingPricePaise: 149900,
  mrpPaise: 199900,
  attributes: { fit: 'Oversized Boxy Fit' },
  images: [
    { url: '/images/products/midnight-oversized-tee-front.svg', alt: 'Front', isPrimary: true },
    { url: '/images/products/midnight-oversized-tee-back.svg', alt: 'Back', isPrimary: false },
  ],
  variants: [
    { _id: 'v_m', sku: 'SWG-MID-M', size: 'M', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 10, isActive: true },
    { _id: 'v_xxl', sku: 'SWG-MID-XXL', size: 'XXL', sizeSystem: 'APPAREL', colorName: 'Jet Black', colorHex: '#181818', stock: 0, isActive: true },
  ],
};

function createTestStore(preloadedState) {
  return configureStore({
    reducer: {
      [apiSlice.reducerPath]: apiSlice.reducer,
      cart: cartReducer,
      auth: authReducer,
      wishlist: wishlistReducer,
    },
    middleware: (getDefault) => getDefault().concat(apiSlice.middleware),
    preloadedState,
  });
}

describe('Swaggin Currency, Cart, Wishlist & UI Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('formats INR currency using en-IN locale and calculates discounts accurately', () => {
    expect(formatINR(149900)).toBe('₹1,499');
    expect(formatINR(149950)).toBe('₹1,499.50');
    expect(formatINR(99900)).toBe('₹999');
    expect(calculateDiscountPercent(199900, 149900)).toBe(25);
    expect(calculateDiscountPercent(100000, 100000)).toBe(0);
  });

  test('keeps same product in different sizes as separate cart items and computes INR shipping threshold', () => {
    let state = cartReducer(
      undefined,
      addToCart({
        productId: 'p1',
        variantId: 'v_m',
        name: 'Midnight Oversized Tee',
        size: 'M',
        unitPricePaise: 59900, // ₹599
        stock: 5,
        qty: 1,
      })
    );

    // Free shipping on all orders
    expect(state.itemsPricePaise).toBe(59900);
    expect(state.shippingPricePaise).toBe(0);
    expect(state.totalPricePaise).toBe(59900);

    // Same product, different size L
    state = cartReducer(
      state,
      addToCart({
        productId: 'p1',
        variantId: 'v_l',
        name: 'Midnight Oversized Tee',
        size: 'L',
        unitPricePaise: 59900,
        stock: 5,
        qty: 1,
      })
    );

    expect(state.cartItems).toHaveLength(2);
    expect(state.itemsPricePaise).toBe(119800);
    expect(state.shippingPricePaise).toBe(0);

    state = cartReducer(
      state,
      updateCartItemQty({ productId: 'p1', variantId: 'v_m', qty: 2 })
    );
    expect(state.cartItems[0].qty).toBe(2);

    state = cartReducer(
      state,
      removeFromCart({ productId: 'p1', variantId: 'v_l' })
    );
    expect(state.cartItems).toHaveLength(1);
  });

  test('manages guest wishlist deduplication and toggling', () => {
    let wState = wishlistReducer(undefined, toggleGuestWishlistId('prod_1'));
    expect(wState.productIds).toEqual(['prod_1']);

    wState = wishlistReducer(wState, setWishlistIds(['prod_1', 'prod_1', 'prod_2']));
    expect(wState.productIds).toEqual(['prod_1', 'prod_2']);

    wState = wishlistReducer(wState, toggleGuestWishlistId('prod_1'));
    expect(wState.productIds).toEqual(['prod_2']);
  });

  test('renders ProductCard with INR pricing, discount, and wishlist toggle', () => {
    const store = createTestStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <ProductCard product={sampleProduct} />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Midnight Oversized Tee')).toBeInTheDocument();
    expect(screen.getByText('₹1,499')).toBeInTheDocument();
    expect(screen.getByText('₹1,999')).toBeInTheDocument();
    expect(screen.getByText('-25%')).toBeInTheDocument();

    const wishBtn = screen.getByRole('button', {
      name: /add midnight oversized tee to wishlist/i,
    });
    fireEvent.click(wishBtn);
    expect(store.getState().wishlist.productIds).toContain('prod_1');
  });

  test('renders Indian ShippingScreen with India fixed country and states list', () => {
    const store = createTestStore({
      auth: { userInfo: { _id: 'u1', name: 'Aarav', email: 'aarav@test.in' } },
    });

    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter>
            <ShippingScreen />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    expect(screen.getByText(/indian shipping address/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue('India')).toHaveAttribute('readonly');
    expect(screen.getByText('Maharashtra')).toBeInTheDocument();
    expect(screen.getByText('Karnataka')).toBeInTheDocument();
  });

  test('resolves product placeholders cleanly and renders ProductImageGallery with lightbox', () => {
    const placeholderProduct = {
      _id: 'prod_placeholder',
      slug: 'unmapped-drop-tee',
      name: 'Unmapped Drop Tee',
    };
    const gallery = resolveProductGallery(placeholderProduct);
    expect(gallery.length).toBeGreaterThanOrEqual(2);
    const cardImgs = resolveProductCardImages(placeholderProduct);
    expect(cardImgs.primary.placeholderLabel).toBe('PRODUCT FRONT');
    expect(cardImgs.secondary.placeholderLabel).toBe('PRODUCT BACK');

    render(
      <ProductImageGallery
        images={gallery}
        productName={placeholderProduct.name}
      />
    );

    expect(screen.getAllByText('PRODUCT FRONT').length).toBeGreaterThanOrEqual(1);
    const enlargeBtn = screen.getByRole('button', {
      name: /open full-screen image viewer/i,
    });
    fireEvent.click(enlargeBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('resolves Spring Pink, Feel Black, Panther Grey, Pulp Fiction Navy, and White photos', () => {
    const springGallery = resolveProductGallery({
      _id: 'prod_spring',
      slug: 'urban-drift-oversized-tee',
      name: 'Urban Drift Oversized Tee',
    });

    expect(springGallery).toHaveLength(6);
    expect(springGallery.map((img) => img.src)).toEqual([
      '/images/products/spring-pink/front-01.webp',
      '/images/products/spring-pink/back-01.webp',
      '/images/products/spring-pink/lifestyle-front-01.webp',
      '/images/products/spring-pink/detail-front-01.webp',
      '/images/products/spring-pink/back-02.webp',
      '/images/products/spring-pink/lifestyle-back-01.webp',
    ]);

    const feelCard = resolveProductCardImages({
      slug: 'midnight-oversized-tee',
      name: 'Midnight Oversized Tee',
    });
    expect(feelCard.primary.src).toBe('/images/products/feel-black/front-01.webp');
    expect(feelCard.secondary.src).toBe('/images/products/feel-black/back-01.webp');

    const pantherCard = resolveProductCardImages({
      slug: 'sandstorm-oversized-tee',
      name: 'Sandstorm Oversized Tee',
    });
    expect(pantherCard.primary.src).toBe('/images/products/panther-beige/front-01.webp');
    expect(pantherCard.secondary.src).toBe('/images/products/panther-beige/back-01.webp');

    const pulpCard = resolveProductCardImages({
      slug: 'outlier-oversized-tee',
      name: 'Outlier Oversized Tee',
    });
    expect(pulpCard.primary.src).toBe('/images/products/pulp-fiction-navy/front-01.webp');
    expect(pulpCard.secondary.src).toBe('/images/products/pulp-fiction-navy/back-01.webp');

    const whiteCard = resolveProductCardImages({
      slug: 'rebel-oversized-tee',
      name: 'Rebel Oversized Tee',
    });
    expect(whiteCard.primary.src).toBe('/images/products/white/front-01.webp');
    expect(whiteCard.secondary.src).toBe('/images/products/white/back-01.webp');
    expect(resolveProductGallery({ slug: 'rebel-oversized-tee', name: 'Rebel Oversized Tee' })).toHaveLength(6);
  });

  test('sanitizes internal redirect paths, external URLs, and malformed storage safely', () => {
    expect(sanitizeRedirectPath('/shipping')).toBe('/shipping');
    expect(sanitizeRedirectPath('/shop?category=tees')).toBe('/shop?category=tees');
    expect(sanitizeRedirectPath('//evil.com')).toBe('/');
    expect(sanitizeRedirectPath('https://evil.com')).toBe('/');
    expect(sanitizeRedirectPath('javascript:alert(1)')).toBe('/');
    expect(sanitizeRedirectPath('/\\evil.com')).toBe('/');

    expect(sanitizeExternalUrl('https://track.example.com/123')).toBe(
      'https://track.example.com/123'
    );
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('data:text/html,<script>1</script>')).toBeNull();

    localStorage.setItem('corrupted_key', '{bad-json');
    expect(safeStorageGetJson('corrupted_key', [])).toEqual([]);
    expect(localStorage.getItem('corrupted_key')).toBeNull();
  });
});
