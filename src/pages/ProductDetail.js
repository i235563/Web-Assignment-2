import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../contexts/PortfolioContext';
import { RiskBadge, CategoryBadge, LiquidityTag, LoadingSpinner } from '../components/UIComponents';
import {
  generateDecisionInsight,
  projectReturns,
  formatCurrency,
  formatPercent,
} from '../utils/financialLogic';
import LOCAL_PRODUCTS from '../data/products';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { addToPortfolio, isInPortfolio } = usePortfolio();

  const [product, setProduct]           = useState(null);
  const [allProducts, setAllProducts]   = useState([]);
  const [loading, setLoading]           = useState(true);
  const [notFound, setNotFound]         = useState(false);
  const [calcAmount, setCalcAmount]     = useState('');
  const [calcYears, setCalcYears]       = useState(5);
  const [projections, setProjections]   = useState([]);
  const [compareId, setCompareId]       = useState('');
  const [compareProduct, setCompareProduct] = useState(null);
  const [justAdded, setJustAdded]       = useState(false);

  useEffect(() => {
    setAllProducts(LOCAL_PRODUCTS);
    const found = LOCAL_PRODUCTS.find(p => String(p.id) === String(id));
    if (!found) { setNotFound(true); } else { setProduct(found); }
    setLoading(false);
  }, [id]);

  // Update projections when calc inputs change
  useEffect(() => {
    const amount = parseFloat(calcAmount);
    if (product && amount > 0) {
      setProjections(projectReturns(amount, product.expectedReturn, calcYears));
    } else {
      setProjections([]);
    }
  }, [calcAmount, calcYears, product]);

  // Load compare product when selection changes
  useEffect(() => {
    if (compareId) {
      const found = allProducts.find(p => String(p.id) === compareId);
      setCompareProduct(found || null);
    } else {
      setCompareProduct(null);
    }
  }, [compareId, allProducts]);

  function handleAdd() {
    addToPortfolio(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  }

  if (loading) return (
    <div className="page-layout" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <LoadingSpinner size={48} />
    </div>
  );

  if (notFound || !product) return (
    <div className="page-layout container">
      <div className="empty-state">
        <span className="empty-state-icon">404</span>
        <h3>Product not found</h3>
        <button className="btn btn-primary" onClick={() => navigate('/products')}>Back to Products</button>
      </div>
    </div>
  );

  const insights       = generateDecisionInsight(product);
  const inPortfolio    = isInPortfolio(product.id);
  const riskPercent    = { low: 25, medium: 60, high: 90 }[product.riskLevel];
  const otherProducts  = allProducts.filter(p => p.id !== product.id);

  return (
    <div className="page-layout detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb fade-in">
          <button className="btn-ghost btn" onClick={() => navigate('/products')}>← Products</button>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{product.name}</span>
        </div>

        <div className="detail-layout">
          {/* Left: Image + Quick Actions */}
          <div className="detail-sidebar fade-in">
            <div className="detail-image-card">
              <img src={product.image} alt={product.name} className="detail-image" />
            </div>

            <div className="detail-quick-stats">
              {[
                { label: 'Expected Return', value: <span style={{ color: 'var(--risk-low)', fontWeight: 700, fontSize: 20 }}>↑ {product.expectedReturn}%</span> },
                { label: 'Risk Level',      value: <RiskBadge riskLevel={product.riskLevel} size="lg" /> },
                { label: 'Category',        value: <CategoryBadge category={product.category} /> },
                { label: 'Liquidity',       value: <LiquidityTag liquidity={product.liquidity} /> },
                { label: 'Min. Investment', value: formatCurrency(product.minInvestment) },
                { label: 'Time Horizon',    value: <span style={{ textTransform: 'capitalize' }}>{product.timeHorizon}</span> },
              ].map(({ label, value }) => (
                <div key={label} className="quick-stat-row">
                  <span className="quick-stat-label">{label}</span>
                  <span className="quick-stat-value">{value}</span>
                </div>
              ))}
            </div>

            <button
              className={`btn btn-primary add-btn ${inPortfolio ? 'added' : ''}`}
              onClick={handleAdd}
              disabled={inPortfolio}
            >
              {inPortfolio ? '✓ In Your Portfolio' : justAdded ? '✓ Added!' : '+ Add to Portfolio'}
            </button>
          </div>

          {/* Right: Details */}
          <div className="detail-main">
            <div className="fade-in">
              <h1 className="detail-title">{product.name}</h1>
              <p className="detail-description">{product.description}</p>
            </div>

            {/* Risk Visualization */}
            <div className="detail-section fade-in-delay-1">
              <h2 className="detail-section-title">Risk Profile</h2>
              <div className="risk-meter">
                <div className="risk-meter-track">
                  <div
                    className={`risk-meter-fill risk-fill-${product.riskLevel}`}
                    style={{ width: `${riskPercent}%` }}
                  />
                </div>
                <div className="risk-meter-labels">
                  <span className="risk-low">Low</span>
                  <span className="risk-medium">Medium</span>
                  <span className="risk-high">High</span>
                </div>
              </div>
            </div>

            {/* Decision Insights */}
            <div className="detail-section fade-in-delay-1">
              <h2 className="detail-section-title">Suitability Insights</h2>
              <div className="insights-list">
                {insights.map((insight, i) => (
                  <div key={i} className="insight-item">
                    <span className="insight-icon">●</span>
                    <p className="insight-text">{insight}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Return Projection Calculator */}
            <div className="detail-section fade-in-delay-2">
              <h2 className="detail-section-title">Return Projection Calculator</h2>
              <div className="calculator">
                <div className="calculator-inputs">
                  <div className="form-group">
                    <label className="form-label">Investment Amount (PKR)</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder={`Min: ${formatCurrency(product.minInvestment)}`}
                      value={calcAmount}
                      onChange={e => setCalcAmount(e.target.value)}
                      min={product.minInvestment}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Time Period: {calcYears} years</label>
                    <input
                      type="range"
                      className="range-slider"
                      min={1} max={20} step={1}
                      value={calcYears}
                      onChange={e => setCalcYears(parseInt(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                {projections.length > 0 && (
                  <div className="projections-grid">
                    {projections
                      .filter(({ year }) => {
                        // Always show year 1, last year, and spread others evenly
                        if (year === 1 || year === calcYears) return true;
                        if (calcYears <= 6) return true; // show all if 6 or fewer
                        // Otherwise show ~4 milestones
                        const milestones = [Math.round(calcYears * 0.25), Math.round(calcYears * 0.5), Math.round(calcYears * 0.75)];
                        return milestones.includes(year);
                      })
                      .slice(0, 6)
                      .map(({ year, value }) => (
                      <div key={year} className="projection-card">
                        <div className="projection-year">Year {year}</div>
                        <div className="projection-value">{formatCurrency(value)}</div>
                        <div className="projection-gain">
                          +{formatCurrency(value - parseFloat(calcAmount))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Product Comparison */}
            <div className="detail-section fade-in-delay-2">
              <h2 className="detail-section-title">Compare with Another Product</h2>
              <select
                className="form-select"
                value={compareId}
                onChange={e => setCompareId(e.target.value)}
                style={{ marginBottom: 'var(--space-md)' }}
              >
                <option value="">Select a product to compare...</option>
                {otherProducts.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>

              {compareProduct && (
                <div className="comparison-table">
                  <div className="comparison-header">
                    <div className="comparison-col header">Attribute</div>
                    <div className="comparison-col current">
                      <CategoryBadge category={product.category} />
                      <span className="comp-name">{product.name.slice(0, 30)}...</span>
                    </div>
                    <div className="comparison-col other">
                      <CategoryBadge category={compareProduct.category} />
                      <span className="comp-name">{compareProduct.name.slice(0, 30)}...</span>
                    </div>
                  </div>
                  {[
                    { label: 'Expected Return', a: `${product.expectedReturn}%`, b: `${compareProduct.expectedReturn}%`, winner: product.expectedReturn > compareProduct.expectedReturn ? 'a' : 'b' },
                    { label: 'Risk Level',      a: product.riskLevel,      b: compareProduct.riskLevel,      winner: ['low','medium','high'].indexOf(product.riskLevel) < ['low','medium','high'].indexOf(compareProduct.riskLevel) ? 'a' : 'b' },
                    { label: 'Liquidity',       a: product.liquidity,      b: compareProduct.liquidity,      winner: ['easy','moderate','locked'].indexOf(product.liquidity) < ['easy','moderate','locked'].indexOf(compareProduct.liquidity) ? 'a' : 'b' },
                    { label: 'Min. Investment', a: formatCurrency(product.minInvestment), b: formatCurrency(compareProduct.minInvestment), winner: product.minInvestment < compareProduct.minInvestment ? 'a' : 'b' },
                    { label: 'Time Horizon',    a: product.timeHorizon,    b: compareProduct.timeHorizon,    winner: null },
                  ].map(row => (
                    <div key={row.label} className="comparison-row">
                      <div className="comparison-col header-col">{row.label}</div>
                      <div className={`comparison-col ${row.winner === 'a' ? 'winner' : ''}`}>
                        {row.a} {row.winner === 'a' && <span className="win-star">★</span>}
                      </div>
                      <div className={`comparison-col ${row.winner === 'b' ? 'winner' : ''}`}>
                        {row.b} {row.winner === 'b' && <span className="win-star">★</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
