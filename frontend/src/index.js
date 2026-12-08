import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import './assets/styles/tailwind.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Provider } from 'react-redux';
import store from './store';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Loader from './components/Loader';
import HomeScreen from './screens/HomeScreen';
import ShopScreen from './screens/ShopScreen';
import ProductScreen from './screens/ProductScreen';

const CartScreen = lazy(() => import('./screens/CartScreen'));
const WishlistScreen = lazy(() => import('./screens/WishlistScreen'));
const LoginScreen = lazy(() => import('./screens/LoginScreen'));
const RegisterScreen = lazy(() => import('./screens/RegisterScreen'));
const ShippingScreen = lazy(() => import('./screens/ShippingScreen'));
const PaymentScreen = lazy(() => import('./screens/PaymentScreen'));
const PlaceOrderScreen = lazy(() => import('./screens/PlaceOrderScreen'));
const OrderScreen = lazy(() => import('./screens/OrderScreen'));
const ProfileScreen = lazy(() => import('./screens/ProfileScreen'));

const AboutScreen = lazy(() =>
  import('./screens/InfoPages').then((m) => ({ default: m.AboutScreen }))
);
const ContactScreen = lazy(() =>
  import('./screens/InfoPages').then((m) => ({ default: m.ContactScreen }))
);
const SizeGuideScreen = lazy(() =>
  import('./screens/InfoPages').then((m) => ({ default: m.SizeGuideScreen }))
);
const ShippingPolicyScreen = lazy(() =>
  import('./screens/InfoPages').then((m) => ({
    default: m.ShippingPolicyScreen,
  }))
);
const ReturnsPolicyScreen = lazy(() =>
  import('./screens/InfoPages').then((m) => ({
    default: m.ReturnsPolicyScreen,
  }))
);
const PrivacyPolicyScreen = lazy(() =>
  import('./screens/InfoPages').then((m) => ({
    default: m.PrivacyPolicyScreen,
  }))
);
const TermsScreen = lazy(() =>
  import('./screens/InfoPages').then((m) => ({ default: m.TermsScreen }))
);
const NotFoundScreen = lazy(() =>
  import('./screens/InfoPages').then((m) => ({ default: m.NotFoundScreen }))
);

const AdminDashboardScreen = lazy(
  () => import('./screens/admin/AdminDashboardScreen')
);
const OrderListScreen = lazy(() => import('./screens/admin/OrderListScreen'));
const ProductListScreen = lazy(
  () => import('./screens/admin/ProductListScreen')
);
const ProductEditScreen = lazy(
  () => import('./screens/admin/ProductEditScreen')
);
const CategoryListScreen = lazy(
  () => import('./screens/admin/CategoryListScreen')
);
const InventoryScreen = lazy(() => import('./screens/admin/InventoryScreen'));
const UserListScreen = lazy(() => import('./screens/admin/UserListScreen'));
const UserEditScreen = lazy(() => import('./screens/admin/UserEditScreen'));

const withSuspense = (element) => (
  <Suspense fallback={<Loader label='Loading page...' />}>{element}</Suspense>
);

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path='/' element={<App />}>
      <Route index={true} path='/' element={<HomeScreen />} />
      <Route path='/shop' element={<ShopScreen />} />
      <Route path='/shop/search/:keyword' element={<ShopScreen />} />
      <Route path='/shop/page/:pageNumber' element={<ShopScreen />} />
      <Route
        path='/shop/search/:keyword/page/:pageNumber'
        element={<ShopScreen />}
      />
      <Route path='/product/:id' element={<ProductScreen />} />

      <Route path='/cart' element={withSuspense(<CartScreen />)} />
      <Route path='/wishlist' element={withSuspense(<WishlistScreen />)} />
      <Route path='/login' element={withSuspense(<LoginScreen />)} />
      <Route path='/register' element={withSuspense(<RegisterScreen />)} />

      <Route path='/about' element={withSuspense(<AboutScreen />)} />
      <Route path='/contact' element={withSuspense(<ContactScreen />)} />
      <Route path='/size-guide' element={withSuspense(<SizeGuideScreen />)} />
      <Route
        path='/shipping-policy'
        element={withSuspense(<ShippingPolicyScreen />)}
      />
      <Route
        path='/returns-policy'
        element={withSuspense(<ReturnsPolicyScreen />)}
      />
      <Route
        path='/privacy-policy'
        element={withSuspense(<PrivacyPolicyScreen />)}
      />
      <Route path='/terms' element={withSuspense(<TermsScreen />)} />

      {/* Registered users */}
      <Route path='' element={<PrivateRoute />}>
        <Route path='/shipping' element={withSuspense(<ShippingScreen />)} />
        <Route path='/payment' element={withSuspense(<PaymentScreen />)} />
        <Route path='/placeorder' element={withSuspense(<PlaceOrderScreen />)} />
        <Route path='/order/:id' element={withSuspense(<OrderScreen />)} />
        <Route path='/profile' element={withSuspense(<ProfileScreen />)} />
      </Route>

      {/* Admin users */}
      <Route path='' element={<AdminRoute />}>
        <Route path='/admin' element={withSuspense(<AdminDashboardScreen />)} />
        <Route
          path='/admin/orderlist'
          element={withSuspense(<OrderListScreen />)}
        />
        <Route
          path='/admin/productlist'
          element={withSuspense(<ProductListScreen />)}
        />
        <Route
          path='/admin/productlist/:pageNumber'
          element={withSuspense(<ProductListScreen />)}
        />
        <Route
          path='/admin/product/create'
          element={withSuspense(<ProductEditScreen />)}
        />
        <Route
          path='/admin/product/:id/edit'
          element={withSuspense(<ProductEditScreen />)}
        />
        <Route
          path='/admin/categories'
          element={withSuspense(<CategoryListScreen />)}
        />
        <Route
          path='/admin/inventory'
          element={withSuspense(<InventoryScreen />)}
        />
        <Route
          path='/admin/userlist'
          element={withSuspense(<UserListScreen />)}
        />
        <Route
          path='/admin/user/:id/edit'
          element={withSuspense(<UserEditScreen />)}
        />
      </Route>

      <Route path='*' element={withSuspense(<NotFoundScreen />)} />
    </Route>
  )
);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <HelmetProvider>
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>
    </HelmetProvider>
  </React.StrictMode>
);

reportWebVitals();
