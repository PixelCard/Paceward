import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './Context/AuthProvider'; 
import NotificationCenter from './components/notification/NotificationCenter';

// Auth & Layout
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import PersistLogin from './components/Auth/PersistLogin';
import RequireRole from './components/Auth/RequireRole';

// Customer Pages
import Home from './pages/Customer/Home/Home';
import Discover from './pages/Customer/Home/Discover';
import SearchingPage from './pages/Customer/Home/Searching';
import CustomerProductDetail from './pages/Customer/Product/ProductDetail';
import Cart from './pages/Customer/Cart/Cart';
import CheckoutConfirm from './pages/Customer/Order/CheckoutConfirm';
import CheckoutSuccess from './pages/Customer/Order/CheckoutSuccess';
import CheckoutFailure from './pages/Customer/Order/CheckoutFailure';
import MyOrders from './pages/Customer/Order/MyOrders';
import TrackOrder from './pages/Customer/Order/TrackOrder';
import CustomerInfo from './pages/Customer/Info/CustomerInfo';
import MyPromotions from './pages/Customer/Promotion/MyPromotions';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashbroad/AdminDashboard';
import CustomerManagement from './pages/Admin/Account/CustomerManagement';
import ProductVariantPage from './pages/Admin/Product/Variant/ProductVariantPage';
import VariantImagesPage from './pages/Admin/Product/Image/VariantImagesPage';
import VariantPriceManager from './pages/Admin/Product/Price/VariantPriceManager';
import VariantOptionValuesPage from './pages/Admin/Product/Optionvalue/VariantOptionValuesPage';
import ProductDetailsPage from './pages/Admin/Product/ProductDetailsPage';

// Error pages
import ServerError from './pages/Error/ServerError';
import NotFound from './pages/Error/NotFound';
import Unauthorized from './pages/Error/Unauthorized';
import Forbidden from './pages/Error/Forbidden';

const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/browse" element={<Discover />} />
        <Route path="/search" element={<SearchingPage />} />
        <Route path="/track-order" element={<TrackOrder />} />
        
        {/* Error Routes */}
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/forbidden" element={<Forbidden />} />
        <Route path="/server-error" element={<ServerError />} />

        {/* Protected Routes (Yêu cầu duy trì đăng nhập) */}
        <Route element={<PersistLogin />}>
          
          {/* Customer Routes */}
          <Route path="/home" element={<Home />} />
          <Route path="/productdetail" element={<CustomerProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout/confirm" element={<CheckoutConfirm />} />
          <Route path="/customer-info" element={<CustomerInfo />} />
          <Route path="/order" element={<MyOrders />} />
          <Route path="/my-promotions" element={<MyPromotions />} />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />
          <Route path="/checkout/failure" element={<CheckoutFailure />} />

          {/* Admin Routes (Yêu cầu quyền Admin) */}
          <Route element={<RequireRole allowedRoles={['Admin']} />}>
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/product-variants" element={<ProductVariantPage />} />
            <Route path="/products/:productId/details" element={<ProductDetailsPage />} />
            <Route path="/variants/:variantId/images" element={<VariantImagesPage />} />
            <Route path="/variants/:variantId/price-manager" element={<VariantPriceManager />} />
            <Route path="/variants/:variantId/option-values" element={<VariantOptionValuesPage />} />
            <Route path="/admin/customers" element={<CustomerManagement />} />
          </Route>
        </Route>

        {/* Catch All */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <NotificationCenter />
      </AuthProvider>
    </BrowserRouter>
  );
}
