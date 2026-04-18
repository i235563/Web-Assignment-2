import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { PortfolioProvider } from './contexts/PortfolioContext';
import { UserProfileProvider } from './contexts/UserProfileContext';

import Navbar  from './components/Navbar';
import Footer  from './components/Footer';

import Home            from './pages/Home';
import Products        from './pages/Products';
import ProductDetail   from './pages/ProductDetail';
import Profile         from './pages/Profile';
import Portfolio       from './pages/Portfolio';
import Recommendations from './pages/Recommendations';
import NotFound        from './pages/NotFound';

import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <PortfolioProvider>
        <UserProfileProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/"                element={<Home />} />
                <Route path="/products"        element={<Products />} />
                <Route path="/product/:id"     element={<ProductDetail />} />
                <Route path="/profile"         element={<Profile />} />
                <Route path="/portfolio"       element={<Portfolio />} />
                <Route path="/recommendations" element={<Recommendations />} />
                <Route path="*"               element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </UserProfileProvider>
      </PortfolioProvider>
    </BrowserRouter>
  );
}
