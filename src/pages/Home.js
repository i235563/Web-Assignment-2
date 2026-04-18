import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { LoadingSpinner, CategoryBadge } from '../components/UIComponents';
import { CATEGORY_LABELS } from '../utils/financialLogic';
import LOCAL_PRODUCTS from '../data/products';
import './Home.css';

const CATEGORIES = ['savings', 'investment', 'insurance', 'crypto'];

const CATEGORY_ICONS = {
  savings:    '🏦',
  investment: '📈',
  insurance:  '🛡️',
  crypto:     '₿',
};

const CATEGORY_DESCRIPTIONS = {
  savings:    'Low-risk, liquid products for capital preservation',
  investment: 'Equity and fund products for medium-term growth',
  insurance:  'Protection products with investment components',
  crypto:     'High-volatility digital asset instruments',
};

export default function Home() {
  const navigate = useNavigate();
  const [allProducts, setAllProducts]         = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [activeCategory, setActiveCategory]   = useState(null);

  useEffect(() => {
    // Use local data — no API dependency
    setAllProducts(LOCAL_PRODUCTS);

    // Featured: pick highest-return product from each category
    const featured = CATEGORIES.map(cat => {
      const inCat = LOCAL_PRODUCTS.filter(p => p.category === cat);
      return inCat.reduce((best, p) =>
        !best || p.expectedReturn > best.expectedReturn ? p : best
      , null);
    }).filter(Boolean);

    setFeaturedProducts(featured);
    setLoading(false);
  }, []);

  // When category button clicked, navigate to listing with filter pre-applied
  function handleCategoryClick(category) {
    setActiveCategory(category);
    navigate(`/products?category=${category}`);
  }

  const stats = [
    { label: 'Financial Products', value: allProducts.length || '20+' },
    { label: 'Product Categories', value: 4 },
    { label: 'Avg. Expected Return', value: allProducts.length ? (allProducts.reduce((s,p) => s + p.expectedReturn, 0) / allProducts.length).toFixed(1) + '%' : '—' },
    { label: 'Min. Investment From', value: 'PKR 1,000' },
  ];

  return (
    <div className="page-layout home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content fade-in">
            <div className="hero-eyebrow">
              <span className="eyebrow-dot" />
              BS FinTech Platform
            </div>
            <h1 className="hero-title">
              Discover Financial<br />
              <span className="hero-title-accent">Products Built</span><br />
              For Your Goals
            </h1>
            <p className="hero-subtitle">
              Explore savings accounts, investment funds, insurance plans, and crypto assets — 
              matched to your risk tolerance and financial horizon.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary hero-cta" onClick={() => navigate('/profile')}>
                Build My Profile →
              </button>
              <button className="btn hero-secondary" onClick={() => navigate('/products')}>
                Browse Products
              </button>
            </div>
          </div>

          {/* Stats bar */}
          <div className="stats-bar fade-in-delay-1">
            {stats.map((stat, i) => (
              <div key={i} className="stat-item">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Navigation */}
      <section className="section">
        <div className="container">
          <h2 className="section-title fade-in">Browse by Category</h2>
          <div className="category-grid fade-in-delay-1">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`category-card ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
              >
                <span className="category-icon">{CATEGORY_ICONS[cat]}</span>
                <span className="category-name">{CATEGORY_LABELS[cat]}</span>
                <span className="category-desc">{CATEGORY_DESCRIPTIONS[cat]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section">
        <div className="container">
          <div className="section-header fade-in">
            <h2 className="section-title">Featured Products</h2>
            <button className="btn btn-ghost" onClick={() => navigate('/products')}>
              View all →
            </button>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
              <LoadingSpinner size={40} />
            </div>
          ) : (
            <div className="featured-grid fade-in-delay-2">
              {featuredProducts.map((product, i) => (
                <div key={product.id} style={{ animationDelay: `${i * 0.1}s` }}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="section how-section">
        <div className="container">
          <h2 className="section-title fade-in" style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>How It Works</h2>
          <div className="how-steps fade-in-delay-1">
            {[
              { n: '01', icon: '👤', title: 'Build Your Profile', desc: 'Tell us your risk tolerance, investment horizon, and monthly capacity.' },
              { n: '02', icon: '⚙️', title: 'Engine Runs',        desc: 'Our algorithm filters and ranks products based on your exact parameters.' },
              { n: '03', icon: '📋', title: 'Get Recommendations', desc: 'Receive a personalised, ranked list of financial products suited to you.' },
              { n: '04', icon: '📊', title: 'Build Portfolio',    desc: 'Add matched products and track your risk distribution and expected returns.' },
            ].map((step, i) => (
              <div key={i} className="how-step">
                <div className="how-step-num">{step.n}</div>
                <div className="how-step-icon">{step.icon}</div>
                <h3 className="how-step-title">{step.title}</h3>
                <p className="how-step-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="section">
        <div className="container">
          <div className="cta-banner fade-in">
            <div className="cta-content">
              <h2 className="cta-title">Get Personalized Recommendations</h2>
              <p className="cta-subtitle">
                Tell us your risk tolerance, investment horizon, and financial goals — 
                we'll match you with the right products.
              </p>
            </div>
            <button className="btn btn-primary cta-btn" onClick={() => navigate('/profile')}>
              Create Financial Profile
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
