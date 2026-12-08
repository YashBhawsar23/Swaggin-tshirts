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
import ShippingScreen from '../screens/ShippingScreen';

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
        unitPricePaise: 50000, // ₹500
        stock: 5,
        qty: 1,
      })
    );

    // Below ₹999 => ₹99 shipping
    expect(state.itemsPricePaise).toBe(50000);
    expect(state.shippingPricePaise).toBe(9900);
    expect(state.totalPricePaise).toBe(59900);

    // Same product, different size L
    state = cartReducer(
      state,
      addToCart({
        productId: 'p1',
        variantId: 'v_l',
        name: 'Midnight Oversized Tee',
        size: 'L',
        unitPricePaise: 50000,
        stock: 5,
        qty: 1,
      })
    );

    expect(state.cartItems).toHaveLength(2);
    // ₹1,000 >= ₹999 => FREE shipping
    expect(state.itemsPricePaise).toBe(100000);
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
    expect(screen.getByText('25% OFF')).toBeInTheDocument();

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
});
