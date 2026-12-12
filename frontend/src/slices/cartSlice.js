import { createSlice } from '@reduxjs/toolkit';
import { updateCart } from '../utils/cartUtils';
import { safeStorageGetJson } from '../utils/security';

const parsedStored = safeStorageGetJson('swaggin_cart', null);

const initialState = parsedStored
  ? {
      cartItems: Array.isArray(parsedStored.cartItems)
        ? parsedStored.cartItems
        : [],
      shippingAddress: parsedStored.shippingAddress || {},
      paymentMethod: parsedStored.paymentMethod || 'Razorpay',
      itemsPricePaise: parsedStored.itemsPricePaise || 0,
      shippingPricePaise: parsedStored.shippingPricePaise || 0,
      codFeePaise: parsedStored.codFeePaise || 0,
      totalPricePaise: parsedStored.totalPricePaise || 0,
    }
  : {
      cartItems: [],
      shippingAddress: {},
      paymentMethod: 'Razorpay',
      itemsPricePaise: 0,
      shippingPricePaise: 0,
      codFeePaise: 0,
      totalPricePaise: 0,
    };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      const existItem = state.cartItems.find(
        (x) =>
          x.productId === item.productId && x.variantId === item.variantId
      );

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.productId === existItem.productId &&
          x.variantId === existItem.variantId
            ? item
            : x
        );
      } else {
        state.cartItems = [...state.cartItems, item];
      }

      return updateCart(state);
    },
    updateCartItemQty: (state, action) => {
      const { productId, variantId, qty } = action.payload;
      state.cartItems = state.cartItems.map((x) =>
        x.productId === productId && x.variantId === variantId
          ? { ...x, qty: Math.max(1, Math.min(qty, x.stock || qty)) }
          : x
      );
      return updateCart(state);
    },
    removeFromCart: (state, action) => {
      const { productId, variantId } = action.payload;
      state.cartItems = state.cartItems.filter(
        (x) => !(x.productId === productId && x.variantId === variantId)
      );
      return updateCart(state);
    },
    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
      localStorage.setItem('swaggin_cart', JSON.stringify(state));
    },
    savePaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
      return updateCart(state);
    },
    clearCartItems: (state) => {
      state.cartItems = [];
      return updateCart(state);
    },
    resetCart: (state) => {
      state.cartItems = [];
      state.shippingAddress = {};
      state.paymentMethod = 'Razorpay';
      return updateCart(state);
    },
  },
});

export const {
  addToCart,
  updateCartItemQty,
  removeFromCart,
  saveShippingAddress,
  savePaymentMethod,
  clearCartItems,
  resetCart,
} = cartSlice.actions;

export default cartSlice.reducer;
