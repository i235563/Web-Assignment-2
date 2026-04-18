/**
 * contexts/PortfolioContext.js
 * ============================
 * Global state for the user's investment portfolio.
 * Provides add, remove, update functions and live stats calculation.
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { calculatePortfolioStats } from '../utils/financialLogic';

const PortfolioContext = createContext(null);

function loadSavedPortfolio() {
  try {
    const saved = localStorage.getItem('finary_portfolio');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function PortfolioProvider({ children }) {
  const [items, setItems] = useState(loadSavedPortfolio);

  // Persist to localStorage whenever items change
  useEffect(() => {
    try { localStorage.setItem('finary_portfolio', JSON.stringify(items)); } catch {}
  }, [items]);

  // Add product to portfolio (or update if already there)
  const addToPortfolio = useCallback((product, amount = product.minInvestment) => {
    setItems(prev => {
      const exists = prev.find(item => item.product.id === product.id);
      if (exists) return prev; // already in portfolio
      return [...prev, { product, allocatedAmount: amount }];
    });
  }, []);

  // Remove a product from portfolio by ID
  const removeFromPortfolio = useCallback((productId) => {
    setItems(prev => prev.filter(item => item.product.id !== productId));
  }, []);

  // Update the allocated amount for a specific product
  const updateAllocation = useCallback((productId, newAmount) => {
    setItems(prev =>
      prev.map(item =>
        item.product.id === productId
          ? { ...item, allocatedAmount: Math.max(0, newAmount) }
          : item
      )
    );
  }, []);

  // Clear entire portfolio
  const clearPortfolio = useCallback(() => {
    setItems([]);
  }, []);

  // Check if a product is already in the portfolio
  const isInPortfolio = useCallback((productId) => {
    return items.some(item => item.product.id === productId);
  }, [items]);

  // Calculated stats (derived from items — no separate state needed)
  const stats = calculatePortfolioStats(items);

  return (
    <PortfolioContext.Provider value={{
      items,
      stats,
      addToPortfolio,
      removeFromPortfolio,
      updateAllocation,
      clearPortfolio,
      isInPortfolio,
      count: items.length,
    }}>
      {children}
    </PortfolioContext.Provider>
  );
}

// Custom hook so components don't import the context directly
export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
