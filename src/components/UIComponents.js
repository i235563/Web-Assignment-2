import React from 'react';

export function RiskBadge({ riskLevel, size = 'sm' }) {
  const labels = { low: 'Low Risk', medium: 'Med Risk', high: 'High Risk' };
  return (
    <span className={`badge risk-badge-${riskLevel}`} style={{ fontSize: size === 'lg' ? '12px' : '10px' }}>
      {labels[riskLevel] || riskLevel}
    </span>
  );
}

export function ReturnDisplay({ value, showTrend = true, size = 'md' }) {
  const fontSize = size === 'lg' ? '20px' : size === 'sm' ? '13px' : '15px';
  const color = value >= 12 ? 'var(--risk-high)' : value >= 7 ? 'var(--risk-medium)' : 'var(--risk-low)';
  return (
    <span style={{ color, fontWeight: 700, fontFamily: 'var(--font-display)', fontSize }}>
      {showTrend && <span style={{ marginRight: 2, fontSize: '0.85em' }}>↑</span>}
      {value.toFixed(2)}%
    </span>
  );
}

export function LiquidityTag({ liquidity }) {
  const config = {
    easy:     { icon: '●', label: 'Easy Access', color: 'var(--risk-low)' },
    moderate: { icon: '◑', label: 'Moderate',    color: 'var(--risk-medium)' },
    locked:   { icon: '○', label: 'Locked',       color: 'var(--text-muted)' },
  };
  const { icon, label, color } = config[liquidity] || config.moderate;
  return (
    <span style={{ color, fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
      {icon} {label}
    </span>
  );
}

export function CategoryBadge({ category }) {
  return <span className={`badge badge-${category}`}>{category}</span>;
}

export function LoadingSpinner({ size = 32 }) {
  return (
    <div style={{
      width: size, height: size,
      border: `3px solid var(--border)`,
      borderTopColor: 'var(--red)',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  );
}
