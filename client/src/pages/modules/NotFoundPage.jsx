import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center' }}>
      <h1 style={{ fontSize: '4rem', fontWeight: '800', color: 'var(--primary)', marginBottom: '0.5rem' }}>404</h1>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', maxWidth: '400px' }}>
        The page or route you are looking for does not exist in CampusLoop Foundation.
      </p>
      <Link to="/dashboard" className="btn btn-primary">
        <Home size={18} />
        Back to Dashboard
      </Link>
    </div>
  );
};

export default NotFoundPage;
