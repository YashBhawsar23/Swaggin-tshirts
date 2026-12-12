import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Outlet, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './assets/styles/toast.css';
import Header from './components/Header';
import Footer from './components/Footer';
import { logout } from './slices/authSlice';

const App = () => {
  const dispatch = useDispatch();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  useEffect(() => {
    const expirationTime = localStorage.getItem('expirationTime');
    if (expirationTime && Date.now() > Number(expirationTime)) {
      dispatch(logout());
    }
  }, [dispatch]);

  return (
    <div className='flex min-h-screen flex-col bg-[#FAF9F6] text-[#171717]'>
      <ToastContainer
        position='bottom-right'
        autoClose={2400}
        hideProgressBar
        newestOnTop
        closeOnClick
        icon={false}
        theme='dark'
      />
      <Header />
      <main className='flex-1'>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default App;
