import { createSlice } from '@reduxjs/toolkit';

const stored = localStorage.getItem('swaggin_wishlist');
const initialState = {
  productIds: stored ? JSON.parse(stored) : [],
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    setWishlistIds: (state, action) => {
      const unique = Array.from(new Set(action.payload || []));
      state.productIds = unique;
      localStorage.setItem('swaggin_wishlist', JSON.stringify(unique));
    },
    toggleGuestWishlistId: (state, action) => {
      const id = action.payload;
      if (state.productIds.includes(id)) {
        state.productIds = state.productIds.filter((item) => item !== id);
      } else {
        state.productIds = [...state.productIds, id];
      }
      localStorage.setItem(
        'swaggin_wishlist',
        JSON.stringify(state.productIds)
      );
    },
    clearWishlist: (state) => {
      state.productIds = [];
      localStorage.removeItem('swaggin_wishlist');
    },
  },
});

export const { setWishlistIds, toggleGuestWishlistId, clearWishlist } =
  wishlistSlice.actions;

export default wishlistSlice.reducer;
