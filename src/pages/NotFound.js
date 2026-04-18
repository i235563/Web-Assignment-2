import React from 'react';
import { useNavigate } from 'react-router-dom';
import './NotFound.css';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="page-layout notfound-page">
      <div className="notfound-content fade-in">
        <div className="notfound-code">404</div>
        <h1 className="notfound-title">Page Not Found</h1>
        <p className="notfound-desc">The route you're looking for doesn't exist in this platform.</p>
        <div className="notfound-actions">
          <button className="btn btn-primary" onClick={() => navigate('/')}>Go Home</button>
          <button className="btn btn-secondary" onClick={() => navigate('/products')}>Browse Products</button>
        </div>
      </div>
    </div>
  );
}
