import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Home from './pages/Home';
const Login = lazy(() => import('./pages/Login'));
const Products = lazy(() => import('./pages/Products'));
const Profile = lazy(() => import('./pages/Profile'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const AdminPanel = lazy(() => import('./pages/admin/AdminPanel'));
import SplashScreen from './components/SplashScreen';
const CategoryProductsPage = lazy(() => import('./pages/CategoryProductsPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Cart = lazy(() => import('./pages/Cart'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Reminders = lazy(() => import('./pages/Reminders'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));
const Feedback = lazy(() => import('./pages/Feedback'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const Unsubscribe = lazy(() => import('./pages/Unsubscribe'));
const AmountCalculator = lazy(() => import('./pages/AmountCalculator'));
import { FEATURES } from './config/features';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function isAdminRole(role) {
  return (role || '').toLowerCase() === 'admin';
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdminRole(user.role)) return <Navigate to="/" replace />;
  return children;
}

/** Shown briefly while a page's code chunk downloads. */
function RouteFallback() {
  return (
    <div className="page-loading" role="status" aria-live="polite" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem' }}>
      <span className="gm-spinner" style={{ width: 22, height: 22, borderWidth: 2 }} aria-hidden />
      Loading…
    </div>
  );
}

function ScrollToTopOnRouteChange() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}

export default function App() {
  // Show splash once per browser session
  const [splash, setSplash] = useState(
    () => !sessionStorage.getItem('splashShown')
  );

  function handleSplashDone() {
    sessionStorage.setItem('splashShown', '1');
    setSplash(false);
  }

  if (splash) return <SplashScreen onDone={handleSplashDone} />;

  return (
    <>
      <ScrollToTopOnRouteChange />
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* User routes (with Navbar + footer) */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:categorySlug" element={<CategoryProductsPage />} />
          <Route path="about-us" element={<AboutUs />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-of-service" element={<TermsOfService />} />
          <Route path="track-order" element={<TrackOrder />} />
          <Route path="feedback" element={<Feedback />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="login" element={<Login />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />
          <Route path="cart" element={<Cart />} />
          <Route path="amount-calculator" element={
            <ProtectedRoute><AmountCalculator /></ProtectedRoute>
          } />
          <Route path="checkout" element={
            <ProtectedRoute><Checkout /></ProtectedRoute>
          } />
          <Route path="order-confirmation/:orderId" element={
            <ProtectedRoute><OrderConfirmation /></ProtectedRoute>
          } />
          <Route path="unsubscribe" element={<Unsubscribe />} />
          <Route path="wishlist" element={
            <ProtectedRoute><Wishlist /></ProtectedRoute>
          } />
          <Route path="reminders" element={
            <ProtectedRoute>
              {FEATURES.REMINDERS ? <Reminders /> : <Navigate to="/profile" replace />}
            </ProtectedRoute>
          } />
        </Route>

        {/* Admin — full-screen, no Navbar */}
        <Route path="/admin" element={
          <AdminRoute><AdminPanel /></AdminRoute>
        } />
        <Route path="/admin/*" element={
          <AdminRoute><AdminPanel /></AdminRoute>
        } />

        {/* Unknown routes → animated 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </>
  );
}
