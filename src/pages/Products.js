import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import FilterPanel from '../components/FilterPanel';
import { LoadingSpinner } from '../components/UIComponents';
import { applyFilters } from '../utils/financialLogic';
import LOCAL_PRODUCTS from '../data/products';
import './Products.css';

const DEFAULT_FILTERS = {
  riskLevels:       [],
  categories:       [],
  liquidity:        'all',
  timeHorizon:      'all',
  minReturn:        0,
  maxReturn:        50,
  maxMinInvestment: 0,
};

export default function Products() {
  const [searchParams]              = useSearchParams();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [filters, setFilters]       = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy]         = useState('return-desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [animating, setAnimating]   = useState(false);

  // Pre-fill category filter from URL param (e.g. from Home page category buttons)
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) setFilters(f => ({ ...f, categories: [cat] }));
  }, [searchParams]);

  useEffect(() => {
    setAllProducts(LOCAL_PRODUCTS);
    setLoading(false);
  }, []);

  // Apply filters and sorting — recalculates whenever filters/sort/products change
  const filteredProducts = useMemo(() => {
    let filtered = applyFilters(allProducts, filters);

    // Search filter — by name or description (debounced via useMemo dependency)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === 'return-desc')     return b.expectedReturn - a.expectedReturn;
      if (sortBy === 'return-asc')      return a.expectedReturn - b.expectedReturn;
      if (sortBy === 'risk-asc')        return ['low','medium','high'].indexOf(a.riskLevel) - ['low','medium','high'].indexOf(b.riskLevel);
      if (sortBy === 'investment-asc')  return a.minInvestment - b.minInvestment;
      return 0;
    });
  }, [allProducts, filters, sortBy]);

  function handleFilterChange(newFilters) {
    // Trigger re-animation when filters change
    setAnimating(true);
    setFilters(newFilters);
    setTimeout(() => setAnimating(false), 50);
  }

  if (loading) return (
    <div className="page-layout" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <LoadingSpinner size={48} />
        <p style={{ marginTop: 16, color: 'var(--text-muted)' }}>Loading financial products...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="page-layout container">
      <div className="empty-state">
        <span className="empty-state-icon">⚠️</span>
        <h3>{error}</h3>
      </div>
    </div>
  );

  return (
    <div className="page-layout products-page">
      <div className="container">
        <div className="products-header fade-in">
          <div>
            <h1 className="products-title">Financial Products</h1>
            <p className="products-subtitle">Browse and filter {allProducts.length} curated financial instruments</p>
          </div>
          <div className="products-controls">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search products..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="search-clear" onClick={() => setSearchQuery('')}>✕</button>
              )}
            </div>
            <div className="sort-control">
              <select
                className="form-select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{ width: 'auto', minWidth: 170 }}
              >
                <option value="return-desc">Highest Return</option>
                <option value="return-asc">Lowest Return</option>
                <option value="risk-asc">Lowest Risk First</option>
                <option value="investment-asc">Min Investment ↑</option>
              </select>
            </div>
          </div>
        </div>

        <div className="products-layout">
          <FilterPanel
            filters={filters}
            onFilterChange={handleFilterChange}
            productCount={filteredProducts.length}
            totalCount={allProducts.length}
          />

          <div className="products-grid-area">
            {/* Active filter tags */}
            {(filters.riskLevels.length > 0 || filters.categories.length > 0 ||
              filters.liquidity !== 'all' || filters.timeHorizon !== 'all' || searchQuery) && (
              <div className="active-filters">
                <span className="active-filters-label">Active filters:</span>
                {searchQuery && (
                  <span className="filter-tag">
                    Search: "{searchQuery}"
                    <button onClick={() => setSearchQuery('')}>✕</button>
                  </span>
                )}
                {filters.riskLevels.map(r => (
                  <span key={r} className="filter-tag">
                    {r} risk
                    <button onClick={() => handleFilterChange({ ...filters, riskLevels: filters.riskLevels.filter(x => x !== r) })}>✕</button>
                  </span>
                ))}
                {filters.categories.map(c => (
                  <span key={c} className="filter-tag">
                    {c}
                    <button onClick={() => handleFilterChange({ ...filters, categories: filters.categories.filter(x => x !== c) })}>✕</button>
                  </span>
                ))}
                {filters.liquidity !== 'all' && (
                  <span className="filter-tag">
                    {filters.liquidity} liquidity
                    <button onClick={() => handleFilterChange({ ...filters, liquidity: 'all' })}>✕</button>
                  </span>
                )}
                {filters.timeHorizon !== 'all' && (
                  <span className="filter-tag">
                    {filters.timeHorizon} horizon
                    <button onClick={() => handleFilterChange({ ...filters, timeHorizon: 'all' })}>✕</button>
                  </span>
                )}
              </div>
            )}
            {filteredProducts.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">🔍</span>
                <h3>No products match your filters</h3>
                <p>Try adjusting your filter criteria</p>
              </div>
            ) : (
              <div className={`products-grid ${animating ? 'filter-animating' : ''}`}>
                {filteredProducts.map((product, i) => (
                  <div
                    key={product.id}
                    className="product-grid-item"
                    style={{ animationDelay: `${Math.min(i * 0.05, 0.3)}s` }}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
