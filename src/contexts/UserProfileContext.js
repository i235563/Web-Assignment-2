/**
 * contexts/UserProfileContext.js
 * ================================
 * Global state for the user's financial profile.
 * Profile directly influences recommendations and product visibility.
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import { getRecommendations } from '../utils/financialLogic';

const UserProfileContext = createContext(null);

const DEFAULT_PROFILE = {
  riskTolerance:       '',
  investmentHorizon:   '',
  monthlyCapacity:     0,
  liquidityPreference: '',
  investmentGoal:      '',
};

// Load saved profile from localStorage on startup
function loadSavedProfile() {
  try {
    const saved = localStorage.getItem('finary_profile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function UserProfileProvider({ children }) {
  const [profile, setProfile] = useState(loadSavedProfile);

  const updateProfile = useCallback((newProfile) => {
    setProfile(newProfile);
    try { localStorage.setItem('finary_profile', JSON.stringify(newProfile)); } catch {}
  }, []);

  // Returns true only when all required fields are filled
  const isProfileComplete = useCallback(() => {
    return (
      profile.riskTolerance !== '' &&
      profile.investmentHorizon !== '' &&
      profile.monthlyCapacity > 0 &&
      profile.liquidityPreference !== '' &&
      profile.investmentGoal !== ''
    );
  }, [profile]);

  // Wraps the recommendation engine — components just call this
  const getProductRecommendations = useCallback((products) => {
    return getRecommendations(products, profile);
  }, [profile]);

  return (
    <UserProfileContext.Provider value={{
      profile,
      updateProfile,
      isProfileComplete,
      getProductRecommendations,
    }}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const ctx = useContext(UserProfileContext);
  if (!ctx) throw new Error('useUserProfile must be used inside UserProfileProvider');
  return ctx;
}
