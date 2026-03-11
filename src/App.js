import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { CartProvider } from './context/CartContext';
import SideCart from './components/SideCart';
import TawkToLoader from './components/TawkToLoader';

import Home from './pages/Home';
import CategoriesPage from './pages/CategoriesPage';
import CategoryProductsPage from './pages/CategoryProductsPage';
import AllProductsPage from './pages/AllProductsPage';
import ProductPage from './pages/ProductPage';
import LoginPage from './pages/LoginPage';
import NotFound from './pages/NotFound';

import SyncPage from './pages/SyncPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminProductFormPage from './pages/AdminProductFormPage';
import AdminProtectedRoute from './routes/AdminProtectedRoute';
import AdminPricingRulesPage from './pages/AdminPricingRulesPage';
import AdminCategoryMappingsPage from './pages/AdminCategoryMappingsPage';

const App = () => {
  return (
    <CartProvider> 
      <Router>
        <Header />
        <SideCart /> 
        <TawkToLoader />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categorias" element={<CategoriesPage />} />
          <Route path="/categorias/:categoryName" element={<CategoryProductsPage />} />
          <Route path="/categorias/:categoryName/:subcategoryName" element={<CategoryProductsPage />} />
          <Route path="/productos/todos" element={<AllProductsPage />} />
          <Route path="/productos/:slug" element={<ProductPage />} />

          <Route path="/79834yhbdgyt562xa" element={<LoginPage />} />

          <Route element={<AdminProtectedRoute />}>
            <Route path="/admin/sync" element={<SyncPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/products/new" element={<AdminProductFormPage />} />
            <Route path="/admin/products/edit/:id" element={<AdminProductFormPage />} />
            <Route path="/admin/pricing-rules" element={<AdminPricingRulesPage />} />
            <Route path="/admin/category-mappings" element={<AdminCategoryMappingsPage />} />
          </Route>
          {/* -------------------------------------------------------- */}

          <Route path="*" element={<NotFound />} />
        </Routes>
        
        <Footer />
      </Router>
    </CartProvider>
  );
};

export default App;