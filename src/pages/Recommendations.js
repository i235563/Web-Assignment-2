import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserProfile } from '../contexts/UserProfileContext';
import ProductCard from '../components/ProductCard';
import { LoadingSpinner } from '../components/UIComponents';
import LOCAL_PRODUCTS from '../data/products';
import './Recommendations.css';

const RISK_LABEL   = { conservative: 'Conservative', moderate: 'Moderate', aggressive: 'Aggressive' };
const HORIZON_LABEL = { short: 'Short Term (1–2 yrs)', medium: 'Medium Term (3–5 yrs)', long: 'Long Term (5+ yrs)' };
const GOAL_LABEL   = { wealth: 'Wealth Building', retirement: 'Retirement', emergency: 'Emergency Fund', purchase: 'Specific Purchase' };

export default function Recommendations() {
  const navigate = useNavigate();
  const { profile, isProfileComplete, getProductRecommendations } = useUserProfile();

  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    if (!isProfileComplete()) { setLoading(false); return; }
    setRecommended(getProductRecommendations(LOCAL_PRODUCTS));
    setLoading(false);
  }, [profile]);

  // Guard: no profile
  if (!isProfileComplete()) {
    return (
      <div className="page-layout container">
        <div className="empty-state" style={{ paddingTop: 'var(--space-2xl)' }}>
          <span className="empty-state-icon">◈</span>
          <h3>No Profile Found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-lg)' }}>
            Create your financial profile first to get personalized recommendations.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/profile')}>
            Create Profile →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-layout recs-page">
      <div className="container">

        {/* Header */}
        <div className="recs-header fade-in">
          <div>
            <div className="recs-eyebrow">Personalized For You</div>
            <h1 className="recs-title">Your Recommendations</h1>
            <p className="recs-subtitle">
              Based on your profile, our engine filtered and ranked{' '}
              <strong style={{ color: 'var(--red)' }}>{recommended.length} products</strong>{' '}
              suited to your financial goals.
            </p>
          </div>
          <button className="btn btn-secondary" onClick={() => navigate('/profile')}>
            Edit Profile
          </button>
        </div>

        {/* Profile Summary Bar */}
        <div className="profile-summary-bar fade-in-delay-1">
          {[
            { label: 'Risk',      value: RISK_LABEL[profile.riskTolerance] },
            { label: 'Horizon',   value: HORIZON_LABEL[profile.investmentHorizon] },
            { label: 'Liquidity', value: { easy: 'Quick Access', moderate: 'Some Flexibility', locked: 'Can Lock' }[profile.liquidityPreference] },
            { label: 'Goal',      value: GOAL_LABEL[profile.investmentGoal] },
            { label: 'Budget',    value: `PKR ${Number(profile.monthlyCapacity).toLocaleString()}/mo` },
          ].map(item => (
            <div key={item.label} className="profile-chip">
              <span className="chip-label">{item.label}</span>
              <span className="chip-value">{item.value}</span>
            </div>
          ))}
        </div>

        {/* How the engine works */}
        <div className="engine-explanation fade-in-delay-1">
          <div className="engine-icon">⚙</div>
          <div className="engine-text">
            <strong>How recommendations are generated: </strong>
            Products are filtered by your risk tolerance ({profile.riskTolerance} → allowed risk levels),
            investment horizon ({profile.investmentHorizon}), liquidity preference ({profile.liquidityPreference}),
            and monthly budget (PKR {Number(profile.monthlyCapacity).toLocaleString()}).
            Results are sorted by {profile.riskTolerance === 'conservative' ? 'lowest risk first' : 'highest expected return first'}.
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-2xl)' }}>
            <LoadingSpinner size={48} />
          </div>
        ) : recommended.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">🔍</span>
            <h3>No matches found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-lg)' }}>
              Your current profile is too restrictive. Try increasing your budget or adjusting your risk/liquidity settings.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/profile')}>Adjust Profile</button>
          </div>
        ) : (
          <div className="recs-grid fade-in-delay-2">
            {recommended.map((product, i) => (
              <div key={product.id} className="rec-item" style={{ animationDelay: `${Math.min(i * 0.06, 0.4)}s` }}>
                <div className="rec-rank">#{i + 1}</div>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
