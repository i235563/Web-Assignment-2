import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePortfolio } from '../contexts/PortfolioContext';
import { RiskBadge, ReturnDisplay, CategoryBadge, LiquidityTag } from './UIComponents';
import { formatCurrency } from '../utils/financialLogic';
import './ProductCard.css';

/**
 * ProductCard
 * -----------
 * Displays a financial product summary.
 * On hover, reveals additional detail overlay.
 * Communicates portfolio actions via context (not props).
 */
export default function ProductCard({ product, showAddButton = true }) {
  const navigate = useNavigate();
  const { addToPortfolio, isInPortfolio } = usePortfolio();
  const [justAdded, setJustAdded] = useState(false);

  const inPortfolio = isInPortfolio(product.id);

  function handleAdd(e) {
    e.stopPropagation(); // prevent card click
    if (!inPortfolio) {
      addToPortfolio(product);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    }
  }

  return (
    <div
      className="product-card"
      onClick={() => navigate(`/product/${product.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && navigate(`/product/${product.id}`)}
    >
      {/* Card header with image */}
      <div className="product-card-image">
        <img src={product.image} alt={product.name} loading="lazy" />
        <div className="product-card-category">
          <CategoryBadge category={product.category} />
        </div>

        {/* Hover overlay — reveals full detail */}
        <div className="details-overlay">
          <div className="overlay-stats">
            <div className="overlay-stat">
              <span className="overlay-label">Min. Investment</span>
              <span className="overlay-value">{formatCurrency(product.minInvestment)}</span>
            </div>
            <div className="overlay-stat">
              <span className="overlay-label">Liquidity</span>
              <LiquidityTag liquidity={product.liquidity} />
            </div>
            <div className="overlay-stat">
              <span className="overlay-label">Horizon</span>
              <span className="overlay-value" style={{ textTransform: 'capitalize' }}>{product.timeHorizon}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="product-card-body">
        <div className="product-card-top">
          <RiskBadge riskLevel={product.riskLevel} />
        </div>

        <h3 className="product-card-name">{product.name}</h3>

        <div className="product-card-return">
          <span className="return-label">Expected Return</span>
          <ReturnDisplay value={product.expectedReturn} />
        </div>

        <div className="product-card-actions">
          <button
            className="view-details-btn"
            onClick={e => { e.stopPropagation(); navigate(`/product/${product.id}`); }}
          >
            View Details
          </button>
          {showAddButton && (
            <button
              className={`add-portfolio-btn ${inPortfolio ? 'added' : ''} ${justAdded ? 'just-added' : ''}`}
              onClick={handleAdd}
              disabled={inPortfolio}
            >
              {inPortfolio ? '✓ Added' : '+'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
