import React from 'react';
import './FilterPanel.css';

/**
 * FilterPanel
 * -----------
 * Renders all filter controls.
 * Communicates changes upward via onFilterChange callback.
 * Parent holds the filter state.
 */
export default function FilterPanel({ filters, onFilterChange, productCount, totalCount }) {

  function toggleMulti(field, value) {
    const current = filters[field];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange({ ...filters, [field]: updated });
  }

  function setSingle(field, value) {
    onFilterChange({ ...filters, [field]: value });
  }

  function resetFilters() {
    onFilterChange({
      riskLevels: [],
      categories: [],
      liquidity: 'all',
      timeHorizon: 'all',
      minReturn: 0,
      maxReturn: 50,
      maxMinInvestment: 0,
    });
  }

  const riskOptions     = ['low', 'medium', 'high'];
  const categoryOptions = ['savings', 'investment', 'insurance', 'crypto'];

  return (
    <aside className="filter-panel">
      <div className="filter-header">
        <h3 className="filter-title">Filters</h3>
        <button className="btn btn-ghost" onClick={resetFilters}>Reset</button>
      </div>

      <div className="filter-results">
        <span className="filter-count">{productCount}</span>
        <span className="filter-count-label"> of {totalCount} products</span>
      </div>

      <div className="divider" />

      {/* Risk Level */}
      <div className="filter-section">
        <label className="filter-section-title">Risk Level</label>
        <div className="filter-checkbox-group">
          {riskOptions.map(risk => (
            <label key={risk} className={`filter-checkbox ${filters.riskLevels.includes(risk) ? 'checked' : ''}`}>
              <input
                type="checkbox"
                checked={filters.riskLevels.includes(risk)}
                onChange={() => toggleMulti('riskLevels', risk)}
              />
              <span className={`check-dot risk-${risk}`} />
              <span className="check-label" style={{ textTransform: 'capitalize' }}>{risk} Risk</span>
            </label>
          ))}
        </div>
      </div>

      {/* Category */}
      <div className="filter-section">
        <label className="filter-section-title">Category</label>
        <div className="filter-checkbox-group">
          {categoryOptions.map(cat => (
            <label key={cat} className={`filter-checkbox ${filters.categories.includes(cat) ? 'checked' : ''}`}>
              <input
                type="checkbox"
                checked={filters.categories.includes(cat)}
                onChange={() => toggleMulti('categories', cat)}
              />
              <span className={`check-dot cat-${cat}`} />
              <span className="check-label" style={{ textTransform: 'capitalize' }}>{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Return Range */}
      <div className="filter-section">
        <label className="filter-section-title">
          Expected Return: {filters.minReturn}% – {filters.maxReturn}%
        </label>
        <div className="range-inputs">
          <div className="range-row">
            <span className="range-label">Min</span>
            <input
              type="range" min={0} max={50} step={0.5}
              value={filters.minReturn}
              onChange={e => setSingle('minReturn', parseFloat(e.target.value))}
              className="range-slider"
            />
            <span className="range-value">{filters.minReturn}%</span>
          </div>
          <div className="range-row">
            <span className="range-label">Max</span>
            <input
              type="range" min={0} max={50} step={0.5}
              value={filters.maxReturn}
              onChange={e => setSingle('maxReturn', parseFloat(e.target.value))}
              className="range-slider"
            />
            <span className="range-value">{filters.maxReturn}%</span>
          </div>
        </div>
      </div>

      {/* Liquidity */}
      <div className="filter-section">
        <label className="filter-section-title">Liquidity</label>
        <select
          className="form-select"
          value={filters.liquidity}
          onChange={e => setSingle('liquidity', e.target.value)}
        >
          <option value="all">All</option>
          <option value="easy">Easy Access</option>
          <option value="moderate">Moderate</option>
          <option value="locked">Locked</option>
        </select>
      </div>

      {/* Time Horizon */}
      <div className="filter-section">
        <label className="filter-section-title">Time Horizon</label>
        <select
          className="form-select"
          value={filters.timeHorizon}
          onChange={e => setSingle('timeHorizon', e.target.value)}
        >
          <option value="all">All</option>
          <option value="short">Short (1–2 yrs)</option>
          <option value="medium">Medium (3–5 yrs)</option>
          <option value="long">Long (5+ yrs)</option>
        </select>
      </div>

      {/* Max Min Investment */}
      <div className="filter-section">
        <label className="filter-section-title">Max Min. Investment (PKR)</label>
        <input
          type="number"
          className="form-input"
          placeholder="No limit"
          value={filters.maxMinInvestment || ''}
          onChange={e => setSingle('maxMinInvestment', parseInt(e.target.value) || 0)}
          min={0}
          step={1000}
        />
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 4 }}>
          0 = no limit
        </span>
      </div>
    </aside>
  );
}
