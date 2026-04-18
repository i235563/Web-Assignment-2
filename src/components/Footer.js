import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="footer-logo-mark">FN</div>
              <span className="footer-logo-text">Fi<span>nary</span></span>
            </div>
            <p className="footer-tagline">
              A comprehensive financial product discovery platform built for the BS FinTech program at FAST National University.
            </p>
          </div>

          {/* Links */}
          <div className="footer-links">
            <div className="footer-col">
              <h4 className="footer-col-title">Platform</h4>
              <button onClick={() => navigate('/')}>Home</button>
              <button onClick={() => navigate('/products')}>Products</button>
              <button onClick={() => navigate('/recommendations')}>Recommendations</button>
            </div>
            <div className="footer-col">
              <h4 className="footer-col-title">Account</h4>
              <button onClick={() => navigate('/profile')}>My Profile</button>
              <button onClick={() => navigate('/portfolio')}>My Portfolio</button>
            </div>
            <div className="footer-col">
              <h4 className="footer-col-title">Categories</h4>
              <button onClick={() => navigate('/products?category=savings')}>Savings</button>
              <button onClick={() => navigate('/products?category=investment')}>Investment</button>
              <button onClick={() => navigate('/products?category=insurance')}>Insurance</button>
              <button onClick={() => navigate('/products?category=crypto')}>Crypto</button>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">
            © {year} Finary · FAST National University · BS Financial Technology · Web Programming Assignment
          </p>
          <p className="footer-disclaimer">
            For educational purposes only. Not real financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
