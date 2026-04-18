import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserProfile } from '../contexts/UserProfileContext';
import { getRecommendations } from '../utils/financialLogic';
import LOCAL_PRODUCTS from '../data/products';
import './Profile.css';

const FIELDS = {
  riskTolerance: {
    label: 'Risk Tolerance',
    description: 'How much volatility can you stomach without losing sleep?',
    options: [
      { value: 'conservative', label: 'Conservative', desc: 'Preserve capital above all else. Low-risk products only.' },
      { value: 'moderate',     label: 'Moderate',     desc: 'Balance between growth and stability. Low + medium risk.' },
      { value: 'aggressive',   label: 'Aggressive',   desc: 'Maximize returns, accept volatility. All risk levels.' },
    ],
  },
  investmentHorizon: {
    label: 'Investment Horizon',
    description: 'How long can you keep your money invested?',
    options: [
      { value: 'short',  label: 'Short Term',  desc: '1–2 years. Need funds relatively soon.' },
      { value: 'medium', label: 'Medium Term', desc: '3–5 years. Planning for a mid-term goal.' },
      { value: 'long',   label: 'Long Term',   desc: '5+ years. Investing for the future.' },
    ],
  },
  liquidityPreference: {
    label: 'Liquidity Preference',
    description: 'How quickly might you need access to your invested money?',
    options: [
      { value: 'easy',     label: 'Need Quick Access', desc: 'Funds must be withdrawable anytime.' },
      { value: 'moderate', label: 'Some Flexibility',  desc: 'Can wait a few days or weeks.' },
      { value: 'locked',   label: 'Can Lock Funds',    desc: 'No issue committing for the full horizon.' },
    ],
  },
  investmentGoal: {
    label: 'Investment Goal',
    description: 'What are you primarily investing for?',
    options: [
      { value: 'wealth',     label: 'Wealth Building', desc: 'Long-term portfolio growth.' },
      { value: 'retirement', label: 'Retirement',      desc: 'Securing financial future post-career.' },
      { value: 'emergency',  label: 'Emergency Fund',  desc: 'Liquid safety net for unexpected costs.' },
      { value: 'purchase',   label: 'Specific Purchase', desc: 'Saving toward a defined goal.' },
    ],
  },
};

const EMPTY_ERRORS = { riskTolerance: '', investmentHorizon: '', monthlyCapacity: '', liquidityPreference: '', investmentGoal: '' };

export default function Profile() {
  const navigate = useNavigate();
  const { profile, updateProfile, isProfileComplete } = useUserProfile();

  const [form, setForm]           = useState({ ...profile, monthlyCapacity: profile.monthlyCapacity || '' });
  const [errors, setErrors]       = useState(EMPTY_ERRORS);
  const [submitted, setSubmitted] = useState(false);
  const [matchCount, setMatchCount] = useState(null);

  // Preview: how many products match as form changes
  useEffect(() => {
    const allFilled = form.riskTolerance && form.investmentHorizon && form.liquidityPreference && form.monthlyCapacity > 0;
    if (!allFilled) { setMatchCount(null); return; }
    const recs = getRecommendations(LOCAL_PRODUCTS, { ...form, monthlyCapacity: parseFloat(form.monthlyCapacity) });
    setMatchCount(recs.length);
  }, [form.riskTolerance, form.investmentHorizon, form.liquidityPreference, form.monthlyCapacity]);

  function setField(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  }

  function validate() {
    const newErrors = { ...EMPTY_ERRORS };
    if (!form.riskTolerance)       newErrors.riskTolerance       = 'Please select a risk tolerance.';
    if (!form.investmentHorizon)   newErrors.investmentHorizon   = 'Please select an investment horizon.';
    if (!form.liquidityPreference) newErrors.liquidityPreference = 'Please select a liquidity preference.';
    if (!form.investmentGoal)      newErrors.investmentGoal      = 'Please select an investment goal.';
    if (!form.monthlyCapacity || parseFloat(form.monthlyCapacity) < 1000)
      newErrors.monthlyCapacity = 'Please enter an amount of at least PKR 1,000.';
    return newErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = validate();
    const hasErrors = Object.values(newErrors).some(Boolean);
    if (hasErrors) { setErrors(newErrors); return; }

    updateProfile({ ...form, monthlyCapacity: parseFloat(form.monthlyCapacity) });
    setSubmitted(true);
    setTimeout(() => navigate('/recommendations'), 1200);
  }

  return (
    <div className="page-layout profile-page">
      <div className="container">
        <div className="profile-header fade-in">
          <h1 className="profile-title">Your Financial Profile</h1>
          <p className="profile-subtitle">
            Answer these questions to receive personalized product recommendations matched to your financial situation.
          </p>
        </div>

        {/* If profile already exists, show summary */}
        {isProfileComplete() && !submitted && (
          <div className="profile-existing fade-in">
            <div className="existing-badge">◆ Profile Active</div>
            <p>Your profile is set. Update it below or <button className="link-btn" onClick={() => navigate('/recommendations')}>view your recommendations →</button></p>
          </div>
        )}

        <div className="profile-layout">
          <form className="profile-form fade-in" onSubmit={handleSubmit} noValidate>

            {/* Radio-style card groups */}
            {Object.entries(FIELDS).map(([fieldKey, fieldDef]) => (
              <div key={fieldKey} className="form-section">
                <div className="form-section-header">
                  <h2 className="form-section-title">{fieldDef.label}</h2>
                  <p className="form-section-desc">{fieldDef.description}</p>
                </div>
                <div className="options-grid">
                  {fieldDef.options.map(opt => (
                    <label
                      key={opt.value}
                      className={`option-card ${form[fieldKey] === opt.value ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name={fieldKey}
                        value={opt.value}
                        checked={form[fieldKey] === opt.value}
                        onChange={() => setField(fieldKey, opt.value)}
                      />
                      <div className="option-check" />
                      <div className="option-content">
                        <span className="option-label">{opt.label}</span>
                        <span className="option-desc">{opt.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
                {errors[fieldKey] && <p className="form-error">{errors[fieldKey]}</p>}
              </div>
            ))}

            {/* Monthly Capacity */}
            <div className="form-section">
              <div className="form-section-header">
                <h2 className="form-section-title">Monthly Investment Capacity</h2>
                <p className="form-section-desc">How much can you invest per month? This filters out products above your budget.</p>
              </div>
              <div className="capacity-input-wrap">
                <span className="capacity-prefix">PKR</span>
                <input
                  type="number"
                  className={`form-input capacity-input ${errors.monthlyCapacity ? 'input-error' : ''}`}
                  placeholder="e.g. 50000"
                  value={form.monthlyCapacity}
                  onChange={e => setField('monthlyCapacity', e.target.value)}
                  min={1000}
                />
              </div>
              {errors.monthlyCapacity && <p className="form-error">{errors.monthlyCapacity}</p>}
            </div>

            {/* Match preview */}
            {matchCount !== null && (
              <div className="match-preview fade-in">
                <span className="match-icon">◈</span>
                <span>
                  Your current profile matches <strong style={{ color: 'var(--navy)' }}>{matchCount} products</strong>
                </span>
              </div>
            )}

            <button
              type="submit"
              className={`btn btn-primary submit-btn ${submitted ? 'submitted' : ''}`}
              disabled={submitted}
            >
              {submitted ? '✓ Profile Saved! Redirecting...' : 'Save Profile & See Recommendations →'}
            </button>
          </form>

          {/* Side explanation */}
          <aside className="profile-aside fade-in-delay-1">
            <div className="aside-card">
              <h3 className="aside-title">How It Works</h3>
              <div className="aside-steps">
                {[
                  { n: '1', t: 'Fill your profile', d: 'Answer questions about your risk appetite and goals.' },
                  { n: '2', t: 'Engine runs',       d: 'Our algorithm matches products to your exact parameters.' },
                  { n: '3', t: 'Get recommendations', d: 'See a personalized, ranked list of suitable products.' },
                  { n: '4', t: 'Build portfolio',   d: 'Add matched products and track your diversification.' },
                ].map(step => (
                  <div key={step.n} className="aside-step">
                    <div className="step-num">{step.n}</div>
                    <div>
                      <div className="step-title">{step.t}</div>
                      <div className="step-desc">{step.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="aside-card risk-guide">
              <h3 className="aside-title">Risk vs. Return</h3>
              <div className="risk-guide-rows">
                {[
                  { level: 'low',    range: '3–7%',   label: 'Low Risk' },
                  { level: 'medium', range: '7–12%',  label: 'Medium Risk' },
                  { level: 'high',   range: '12–27%', label: 'High Risk' },
                ].map(r => (
                  <div key={r.level} className="risk-guide-row">
                    <div className={`risk-dot risk-${r.level}`} />
                    <span className="risk-guide-label">{r.label}</span>
                    <span className="risk-guide-range">{r.range}</span>
                  </div>
                ))}
              </div>
              <p className="risk-guide-note">Higher returns always come with higher risk. Your profile ensures you only see products suitable for your tolerance.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
