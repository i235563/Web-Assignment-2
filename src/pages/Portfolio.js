import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePortfolio } from '../contexts/PortfolioContext';
import { RiskBadge, CategoryBadge } from '../components/UIComponents';
import { formatCurrency, formatPercent } from '../utils/financialLogic';
import './Portfolio.css';

export default function Portfolio() {
  const navigate = useNavigate();
  const { items, stats, removeFromPortfolio, updateAllocation, clearPortfolio } = usePortfolio();

  const [editingId, setEditingId]   = useState(null);
  const [editAmount, setEditAmount] = useState('');

  function startEdit(item) {
    setEditingId(item.product.id);
    setEditAmount(item.allocatedAmount);
  }

  function saveEdit(productId) {
    const val = parseFloat(editAmount);
    if (!isNaN(val) && val > 0) updateAllocation(productId, val);
    setEditingId(null);
  }

  // Warning: more than 70% high-risk
  const highRiskWarning = stats.riskDistribution.high > 70;

  if (items.length === 0) {
    return (
      <div className="page-layout container">
        <div className="empty-state" style={{ paddingTop: 'var(--space-2xl)' }}>
          <span className="empty-state-icon">⬡</span>
          <h3>Your Portfolio is Empty</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-lg)' }}>
            Browse products and add them to start building your portfolio.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/products')}>Browse Products →</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-layout portfolio-page">
      <div className="container">
        <div className="portfolio-header fade-in">
          <div>
            <h1 className="portfolio-title">My Portfolio</h1>
            <p className="portfolio-subtitle">{items.length} investment{items.length !== 1 ? 's' : ''} · {formatCurrency(stats.totalInvested)} total allocated</p>
          </div>
          <button className="btn btn-danger" onClick={() => { if (window.confirm('Clear your entire portfolio?')) clearPortfolio(); }}>
            Clear All
          </button>
        </div>

        {/* High-risk warning */}
        {highRiskWarning && (
          <div className="warning-banner fade-in">
            ⚠️ <strong>Concentration Warning:</strong> {stats.riskDistribution.high.toFixed(0)}% of your portfolio is in high-risk products. Consider diversifying into lower-risk instruments.
          </div>
        )}

        <div className="portfolio-layout">
          {/* Left: Product list */}
          <div className="portfolio-items fade-in">
            <h2 className="section-heading">Investments</h2>
            {items.map(item => (
              <div key={item.product.id} className="portfolio-item-card">
                <div className="item-image-wrap">
                  <img src={item.product.image} alt={item.product.name} className="item-image" />
                </div>

                <div className="item-info">
                  <div className="item-top">
                    <CategoryBadge category={item.product.category} />
                    <RiskBadge riskLevel={item.product.riskLevel} />
                  </div>
                  <h3 className="item-name">{item.product.name}</h3>
                  <div className="item-meta">
                    <span style={{ color: 'var(--risk-low)', fontWeight: 600 }}>↑ {item.product.expectedReturn}% p.a.</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                      · {item.product.liquidity} liquidity · {item.product.timeHorizon} horizon
                    </span>
                  </div>
                </div>

                <div className="item-amount">
                  {editingId === item.product.id ? (
                    <div className="edit-amount-wrap">
                      <input
                        type="number"
                        className="form-input edit-input"
                        value={editAmount}
                        onChange={e => setEditAmount(e.target.value)}
                        min={item.product.minInvestment}
                        autoFocus
                      />
                      <button className="btn btn-primary btn-sm" onClick={() => saveEdit(item.product.id)}>Save</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>✕</button>
                    </div>
                  ) : (
                    <div className="amount-display">
                      <div className="amount-value">{formatCurrency(item.allocatedAmount)}</div>
                      <div className="amount-pct">
                        {stats.totalInvested > 0
                          ? ((item.allocatedAmount / stats.totalInvested) * 100).toFixed(1)
                          : 0}% of portfolio
                      </div>
                      <div className="item-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => startEdit(item)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => removeFromPortfolio(item.product.id)}>Remove</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            <button className="btn btn-secondary add-more-btn" onClick={() => navigate('/products')}>
              + Add More Products
            </button>
          </div>

          {/* Right: Stats Panel */}
          <aside className="portfolio-stats fade-in-delay-1">
            {/* Summary card */}
            <div className="stats-card">
              <h2 className="section-heading">Portfolio Summary</h2>

              <div className="stat-row">
                <span className="stat-label">Total Invested</span>
                <span className="stat-big">{formatCurrency(stats.totalInvested)}</span>
              </div>

              <div className="stat-row">
                <span className="stat-label">Weighted Expected Return</span>
                <span className="stat-big return-highlight">{formatPercent(stats.weightedReturn)}</span>
              </div>

              <div className="divider" />

              <div className="stat-label mb-sm">Diversification Score</div>
              <div className="divers-bar-wrap">
                <div className="divers-bar-track">
                  <div
                    className="divers-bar-fill"
                    style={{ width: `${stats.diversificationScore}%` }}
                  />
                </div>
                <span className="divers-score">{stats.diversificationScore}/100</span>
              </div>
              <p className="divers-hint">
                {stats.diversificationScore >= 70
                  ? 'Well diversified across categories.'
                  : stats.diversificationScore >= 40
                  ? 'Moderate diversification. Consider adding more categories.'
                  : 'Low diversification. Your portfolio is concentrated.'}
              </p>
            </div>

            {/* Risk Distribution */}
            <div className="stats-card">
              <h2 className="section-heading">Risk Distribution</h2>
              {[
                { key: 'low',    label: 'Low Risk',    color: 'var(--risk-low)' },
                { key: 'medium', label: 'Medium Risk', color: 'var(--risk-medium)' },
                { key: 'high',   label: 'High Risk',   color: 'var(--risk-high)' },
              ].map(({ key, label, color }) => (
                <div key={key} className="dist-row">
                  <div className="dist-label-row">
                    <span className="dist-label" style={{ color }}>{label}</span>
                    <span className="dist-pct">{stats.riskDistribution[key].toFixed(1)}%</span>
                  </div>
                  <div className="dist-track">
                    <div
                      className="dist-fill"
                      style={{ width: `${stats.riskDistribution[key]}%`, background: color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Category Distribution */}
            <div className="stats-card">
              <h2 className="section-heading">Category Breakdown</h2>
              {Object.entries(stats.categoryDistribution).map(([cat, pct]) => (
                <div key={cat} className="dist-row">
                  <div className="dist-label-row">
                    <span className="dist-label" style={{ textTransform: 'capitalize' }}>{cat}</span>
                    <span className="dist-pct">{pct.toFixed(1)}%</span>
                  </div>
                  <div className="dist-track">
                    <div className="dist-fill cat-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => navigate('/recommendations')}>
              View Recommendations →
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
