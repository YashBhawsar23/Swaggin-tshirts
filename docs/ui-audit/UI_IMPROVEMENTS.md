# SWAGGIN — Implemented UI/UX Improvements Log

## 1. Files Modified

| File | Category | Key Improvements |
|---|---|---|
| `frontend/src/assets/styles/tailwind.input.css` (+ compiled `tailwind.css`) | Design System / Contrast | Raised `--color-text-secondary` / `--swaggin-text-secondary` to `#595959` and `--color-error` to `#B91C1C` for WCAG 2.2 AA contrast. |
| `frontend/src/components/Message.jsx` | Accessibility / Contrast | Updated danger/error alert foreground to `#B91C1C`. |
| `frontend/src/components/Header.jsx` | Navigation & Mobile UX | Removed announcement bar `truncate` so `320px` displays full promo message; scaled centered wordmark at `320px` (`h-[18px] min-[360px]:h-6 sm:h-7`) to clear wishlist icon; unified wishlist and bag to matching inline count badges with `min-h-[40px] min-w-[40px]` tap targets and `h-11 w-11` mobile menu trigger. |
| `frontend/src/screens/ShopScreen.jsx` | Browsing & Filtering UX | Added `Home / Shop` `<nav aria-label='Breadcrumb'>`, explicit `Clear "<keyword>"` pill on searches, contextual empty state, and fixed the top-jammed Sort `<select>` alignment (`py-2.5 px-3.5 leading-normal`) without duplicate chevrons. |
| `frontend/src/components/Paginate.jsx` | Touch Targets / A11y | Enlarged page controls to `min-h-[44px] min-w-[44px]` and added `aria-current='page'`. |
| `frontend/src/components/ProductCard.jsx` | Product Card Ergonomics | Enlarged mobile wishlist heart button from `32x32` (`h-8 w-8`) to `40x40` (`h-10 w-10`) and upgraded fit label to `#595959`. |
| `frontend/src/components/ProductImageGallery.jsx` | Mobile PDP Gallery | Replaced horizontally overflowing 6-thumb strip (`w-12` flex) with `grid grid-cols-6 gap-1.5 sm:gap-2` (`<=6` images) so all 6 thumbnails fit cleanly at `320px` & `375px`; enlarged fullscreen toggle to `h-11 w-11`. |
| `frontend/src/components/SizeGuideModal.jsx` | Mobile Modal Responsiveness | Added `overflow-x-auto` around `SizeChartTable`, `max-h-[90vh] overflow-y-auto` on modal panel, and `h-11 w-11` close target. |
| `frontend/src/components/ImageLightbox.jsx` | Touch Targets | Enlarged zoom (`min-h-[44px]`) and close (`h-11 w-11`) buttons. |
| `frontend/src/components/LookbookGallery.jsx` | Touch Discoverability | Exposed fullscreen image viewer trigger cleanly on touch viewports (`h-10 w-10 opacity-85 md:opacity-0 md:group-hover:opacity-100`). |
| `frontend/src/screens/ProductScreen.jsx` | PDP Hierarchy & A11y | Improved label contrast to `#595959`, enlarged `Size Guide` (`min-h-[36px]`) and `Submit Review` (`min-h-[44px]`) controls. |
| `frontend/src/screens/CartScreen.jsx` | Cart Ergonomics & Mobile | Upgraded quantity `-/+` buttons (`h-10 w-10`), gave `Save for Later` & `Remove` `min-h-[40px] whitespace-nowrap` so actions stay clean at `320px`, aligned free-shipping summary text, and added `Continue Shopping` link. |
| `frontend/src/screens/WishlistScreen.jsx` | Wishlist Usability | Enlarged remove button (`h-10 w-10`), size pills (`min-h-[36px] min-w-[36px]`), and `Move to Bag` CTA (`h-11`). |
| `frontend/src/screens/PlaceOrderScreen.jsx` | Empty State Guidance | Added `Explore Drop 001` CTA button whenever `cartItems` is empty on `/placeorder`. |
| `frontend/src/screens/LoginScreen.jsx` & `RegisterScreen.jsx` | Auth Consistency & A11y | Added `autoComplete` attributes, synced `RegisterScreen` `minLength={8}` & `"8+ chars (letter & number)"` placeholder with hardened backend rules, and darkened labels to `#595959`. |
| `frontend/src/screens/ProfileScreen.jsx` | Account Form A11y | Added missing `htmlFor`/`id`/`aria-label`/`autoComplete` links across profile and password fields, aligned inputs to `h-11`, and matched `minLength={8}` password policy. |
| `frontend/src/components/AdminLayout.jsx` | Admin Mobile Touch Targets | Increased admin nav tab link height to `min-h-[44px]` and updated subtitle contrast to `#595959`. |
