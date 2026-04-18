import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../contexts/PortfolioContext';
import { useUserProfile } from '../contexts/UserProfileContext';
import './Navbar.css';

export default function Navbar() {
  const { count } = usePortfolio();
  const { isProfileComplete } = useUserProfile();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() { setMenuOpen(false); }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <NavLink to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-mark">◆</span>
          <span className="logo-text">Fi<span className="logo-accent">nary</span></span>
        </NavLink>

        {/* Desktop Navigation Links */}
        <div className="navbar-links">
          <NavLink to="/"               className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} end>Home</NavLink>
          <NavLink to="/products"       className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Products</NavLink>
          <NavLink to="/profile"        className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Profile</NavLink>
          <NavLink to="/portfolio"      className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Portfolio {count > 0 && <span className="nav-badge">{count}</span>}</NavLink>
          {isProfileComplete() && (
            <NavLink to="/recommendations" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              For You ✦
            </NavLink>
          )}
        </div>

        {/* Right actions */}
        <div className="navbar-actions">
          <button className="portfolio-btn" onClick={() => navigate('/portfolio')}>
            <span className="portfolio-icon">⬡</span>
            <span>Portfolio</span>
            {count > 0 && <span className="portfolio-count">{count}</span>}
          </button>

          {/* Mobile hamburger */}
          <button className="hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Toggle menu">
            <span className={`ham-line ${menuOpen ? 'open' : ''}`} />
            <span className={`ham-line ${menuOpen ? 'open' : ''}`} />
            <span className={`ham-line ${menuOpen ? 'open' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <NavLink to="/"               className="mobile-link" onClick={closeMenu} end>Home</NavLink>
          <NavLink to="/products"       className="mobile-link" onClick={closeMenu}>Products</NavLink>
          <NavLink to="/profile"        className="mobile-link" onClick={closeMenu}>Profile</NavLink>
          <NavLink to="/portfolio"      className="mobile-link" onClick={closeMenu}>Portfolio {count > 0 && `(${count})`}</NavLink>
          {isProfileComplete() && (
            <NavLink to="/recommendations" className="mobile-link" onClick={closeMenu}>For You ✦</NavLink>
          )}
        </div>
      )}
    </nav>
  );
}
