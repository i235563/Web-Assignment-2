/**
 * utils/financialLogic.js
 * ========================
 * Core financial logic for the Finary platform.
 * All recommendation, scoring, and calculation functions live here.
 * This is intentionally separated so it's easy to test and explain.
 */

// ─────────────────────────────────────────────
// RISK & PROFILE MAPPINGS
// ─────────────────────────────────────────────

/**
 * Maps user risk tolerance to allowed product risk levels.
 * Conservative users only see low risk — they shouldn't be exposed to volatility.
 * Moderate users can handle low + medium.
 * Aggressive users can see everything (including low — diversification still matters).
 */
export const RISK_TOLERANCE_MAP = {
  conservative: ['low'],
  moderate: ['low', 'medium'],
  aggressive: ['low', 'medium', 'high'],
};

/**
 * Maps investment horizon to allowed product time horizons.
 * A short-horizon user shouldn't be locked into long-term products.
 * A long-horizon user can invest in anything from short to long.
 */
export const HORIZON_MAP = {
  short: ['short'],
  medium: ['short', 'medium'],
  long: ['short', 'medium', 'long'],
};

/**
 * Maps liquidity preference to allowed product liquidity types.
 * Someone who needs quick access should never see "locked" products.
 * Someone willing to lock funds can see everything.
 */
export const LIQUIDITY_MAP = {
  easy: ['easy'],
  moderate: ['easy', 'moderate'],
  locked: ['easy', 'moderate', 'locked'],
};

// ─────────────────────────────────────────────
// RECOMMENDATION ENGINE
// ─────────────────────────────────────────────

/**
 * Main recommendation function.
 * Takes all products and user profile, returns filtered + sorted list.
 * 
 * Steps:
 * 1. Filter by risk tolerance
 * 2. Filter by investment horizon
 * 3. Filter by liquidity preference
 * 4. Filter by budget (minInvestment <= monthlyCapacity)
 * 5. Sort: conservative → lowest risk first; others → highest return first
 */
export function getRecommendations(products, userProfile) {
  if (!userProfile || !userProfile.riskTolerance) return [];

  const allowedRisk      = RISK_TOLERANCE_MAP[userProfile.riskTolerance] || ['low'];
  const allowedHorizon   = HORIZON_MAP[userProfile.investmentHorizon]    || ['short'];
  const allowedLiquidity = LIQUIDITY_MAP[userProfile.liquidityPreference]|| ['easy'];

  const filtered = products.filter(p =>
    allowedRisk.includes(p.riskLevel) &&
    allowedHorizon.includes(p.timeHorizon) &&
    allowedLiquidity.includes(p.liquidity) &&
    p.minInvestment <= (userProfile.monthlyCapacity || Infinity)
  );

  // Conservative users: sort by lowest risk first, then by return descending
  // Everyone else: sort by highest expected return first
  if (userProfile.riskTolerance === 'conservative') {
    const riskOrder = { low: 0, medium: 1, high: 2 };
    return filtered.sort((a, b) =>
      riskOrder[a.riskLevel] - riskOrder[b.riskLevel] ||
      b.expectedReturn - a.expectedReturn
    );
  }

  return filtered.sort((a, b) => b.expectedReturn - a.expectedReturn);
}

// ─────────────────────────────────────────────
// PRODUCT FILTERING (for Product Listing page)
// ─────────────────────────────────────────────

/**
 * Applies all active filters to the product list.
 * ALL filters combine with AND logic — a product must satisfy every active filter.
 */
export function applyFilters(products, filters) {
  return products.filter(p => {
    const riskOk      = filters.riskLevels.length === 0    || filters.riskLevels.includes(p.riskLevel);
    const categoryOk  = filters.categories.length === 0    || filters.categories.includes(p.category);
    const liquidityOk = filters.liquidity === 'all'        || p.liquidity === filters.liquidity;
    const horizonOk   = filters.timeHorizon === 'all'      || p.timeHorizon === filters.timeHorizon;
    const returnOk    = p.expectedReturn >= filters.minReturn && p.expectedReturn <= filters.maxReturn;
    const budgetOk    = filters.maxMinInvestment === 0     || p.minInvestment <= filters.maxMinInvestment;

    return riskOk && categoryOk && liquidityOk && horizonOk && returnOk && budgetOk;
  });
}

// ─────────────────────────────────────────────
// PORTFOLIO CALCULATIONS
// ─────────────────────────────────────────────

/**
 * Calculates portfolio-level statistics from a list of items.
 * Each item = { product, allocatedAmount }
 *
 * Returns:
 * - totalInvested: sum of all allocations
 * - weightedReturn: portfolio's expected annual return (weighted by allocation)
 * - riskDistribution: { low, medium, high } as percentages
 * - categoryDistribution: { savings, investment, insurance, crypto } as percentages
 * - diversificationScore: 0–100 score based on how spread out the portfolio is
 */
export function calculatePortfolioStats(items) {
  if (!items || items.length === 0) {
    return {
      totalInvested: 0,
      weightedReturn: 0,
      riskDistribution: { low: 0, medium: 0, high: 0 },
      categoryDistribution: {},
      diversificationScore: 0,
    };
  }

  const totalInvested = items.reduce((sum, item) => sum + item.allocatedAmount, 0);

  // Weighted return = sum of (weight * return) for each item
  const weightedReturn = items.reduce((sum, item) => {
    const weight = item.allocatedAmount / totalInvested;
    return sum + weight * item.product.expectedReturn;
  }, 0);

  // Risk distribution (percentage of portfolio per risk level)
  const riskTotals = { low: 0, medium: 0, high: 0 };
  items.forEach(item => {
    riskTotals[item.product.riskLevel] += item.allocatedAmount;
  });
  const riskDistribution = {
    low:    totalInvested > 0 ? (riskTotals.low    / totalInvested) * 100 : 0,
    medium: totalInvested > 0 ? (riskTotals.medium / totalInvested) * 100 : 0,
    high:   totalInvested > 0 ? (riskTotals.high   / totalInvested) * 100 : 0,
  };

  // Category distribution
  const categoryTotals = {};
  items.forEach(item => {
    const cat = item.product.category;
    categoryTotals[cat] = (categoryTotals[cat] || 0) + item.allocatedAmount;
  });
  const categoryDistribution = {};
  Object.entries(categoryTotals).forEach(([cat, total]) => {
    categoryDistribution[cat] = totalInvested > 0 ? (total / totalInvested) * 100 : 0;
  });

  // Diversification score:
  // Max score = 100 when portfolio has 4+ categories AND no single category > 40%
  // Penalized when over-concentrated
  const numCategories = Object.keys(categoryDistribution).length;
  const maxCategoryPct = Math.max(...Object.values(categoryDistribution));
  const categoryScore = Math.min(numCategories / 4, 1) * 50;   // up to 50 pts for breadth
  const concentrationScore = Math.max(0, (1 - maxCategoryPct / 100)) * 50; // up to 50 pts for spread
  const diversificationScore = Math.round(categoryScore + concentrationScore);

  return {
    totalInvested,
    weightedReturn: parseFloat(weightedReturn.toFixed(2)),
    riskDistribution,
    categoryDistribution,
    diversificationScore,
  };
}

/**
 * Projects how much an investment grows over time (compound interest).
 * Formula: FV = PV * (1 + r)^t
 */
export function projectReturns(principal, annualReturnPercent, years) {
  const rate = annualReturnPercent / 100;
  const results = [];
  for (let t = 1; t <= years; t++) {
    results.push({
      year: t,
      value: Math.round(principal * Math.pow(1 + rate, t)),
    });
  }
  return results;
}

// ─────────────────────────────────────────────
// DECISION INSIGHT GENERATOR
// ─────────────────────────────────────────────

/**
 * Dynamically generates a human-readable suitability description for a product.
 * Nothing is hardcoded here — it's built from the product's own attributes.
 */
export function generateDecisionInsight(product) {
  const insights = [];

  // Risk-based insight
  if (product.riskLevel === 'low') {
    insights.push('Suitable for conservative investors prioritizing capital preservation over growth.');
  } else if (product.riskLevel === 'medium') {
    insights.push('Designed for moderate investors seeking a balance between growth and stability.');
  } else if (product.riskLevel === 'high') {
    insights.push('Best for aggressive investors comfortable with significant volatility in pursuit of higher returns.');
  }

  // Liquidity-based insight
  if (product.liquidity === 'locked') {
    insights.push('Funds are locked for the investment period — early withdrawal may incur penalties.');
  } else if (product.liquidity === 'moderate') {
    insights.push('Some liquidity available, though withdrawals may take a few business days.');
  } else if (product.liquidity === 'easy') {
    insights.push('Highly liquid — you can access your funds quickly when needed.');
  }

  // Time horizon insight
  if (product.timeHorizon === 'long') {
    insights.push('Optimal when held for 5+ years to fully realize compounding benefits.');
  } else if (product.timeHorizon === 'medium') {
    insights.push('Best suited for a 3–5 year investment window.');
  } else if (product.timeHorizon === 'short') {
    insights.push('Suitable for short-term goals within 1–2 years.');
  }

  // Return-based insight
  if (product.expectedReturn > 15) {
    insights.push(`High expected return of ${product.expectedReturn}% reflects the elevated risk — past performance does not guarantee future results.`);
  } else if (product.expectedReturn >= 7) {
    insights.push(`A competitive expected return of ${product.expectedReturn}% makes this suitable for medium-term wealth building.`);
  } else {
    insights.push(`A stable expected return of ${product.expectedReturn}% with lower volatility than market-linked instruments.`);
  }

  return insights;
}

// ─────────────────────────────────────────────
// DATA TRANSFORMATION (API → Financial Product)
// ─────────────────────────────────────────────

/**
 * Maps Fake Store API categories to financial product categories.
 * This is deterministic — same input always produces same output.
 */
const CATEGORY_MAP = {
  'electronics':      'investment',
  'jewelery':         'savings',
  "men's clothing":   'insurance',
  "women's clothing": 'crypto',
};

const RISK_MAP = {
  investment: 'medium',
  savings:    'low',
  insurance:  'low',
  crypto:     'high',
};

const LIQUIDITY_MAP_BY_CATEGORY = {
  investment: 'moderate',
  savings:    'easy',
  insurance:  'locked',
  crypto:     'easy',
};

const HORIZON_MAP_BY_RISK = {
  low:    'short',
  medium: 'long',
  high:   'long',
};

/**
 * Generates a deterministic expected return based on product ID and risk.
 * Using product.id as a seed ensures the same product always gets the same return
 * (avoids random fluctuation on each render).
 */
function deterministicReturn(id, risk) {
  const seed = (id * 17) % 100; // deterministic, not random
  if (risk === 'low')    return parseFloat((3  + (seed % 40) / 10).toFixed(2)); // 3–7%
  if (risk === 'medium') return parseFloat((7  + (seed % 50) / 10).toFixed(2)); // 7–12%
  if (risk === 'high')   return parseFloat((12 + (seed % 150)/ 10).toFixed(2)); // 12–27%
  return 5;
}

/**
 * Transforms a raw Fake Store API product into a Finary financial product.
 * Every field is derived systematically from the API data — no random assignment.
 */
export function transformToFinancialProduct(apiProduct) {
  const category   = CATEGORY_MAP[apiProduct.category] || 'investment';
  const riskLevel  = RISK_MAP[category];
  const liquidity  = LIQUIDITY_MAP_BY_CATEGORY[category];
  const timeHorizon = HORIZON_MAP_BY_RISK[riskLevel];
  const expectedReturn = deterministicReturn(apiProduct.id, riskLevel);
  const minInvestment  = Math.round(apiProduct.price * 1000 / 100) * 100; // round to nearest 100

  return {
    id:             apiProduct.id,
    name:           apiProduct.title,
    category,
    description:    apiProduct.description,
    minInvestment,
    riskLevel,
    expectedReturn,
    liquidity,
    timeHorizon,
    image:          apiProduct.image,
    rating:         apiProduct.rating?.rate || 0,
  };
}

// ─────────────────────────────────────────────
// FORMATTING HELPERS
// ─────────────────────────────────────────────

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPercent(value) {
  return `${value.toFixed(2)}%`;
}

export const CATEGORY_LABELS = {
  savings:    'Savings',
  investment: 'Investment',
  insurance:  'Insurance',
  crypto:     'Crypto',
};

export const RISK_LABELS = {
  low:    'Low Risk',
  medium: 'Medium Risk',
  high:   'High Risk',
};
