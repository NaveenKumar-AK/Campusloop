import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { BookOpen, Code, Server, Package, Repeat, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ResourceSharingPage = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    API.get('/resources/status')
      .then((res) => {
        setStatus(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to reach /api/resources/status backend endpoint.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="page-wrapper">
      <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      {/* Header Banner */}
      <div className="glass-card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-warning">Developer 2 Module Workspace</span>
              <span className="badge badge-primary">Module 2</span>
            </div>
            <h1 style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <BookOpen style={{ color: 'var(--accent-cyan)' }} />
              Resource Sharing
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
              Peer-to-peer campus library & physical equipment exchange.
            </p>
          </div>

          <Badge variant="credits">
            Uses Contribution Credits
          </Badge>
        </div>
      </div>

      {/* Backend API Connection Status Box */}
      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Server size={18} style={{ color: 'var(--accent-cyan)' }} />
          Module API Integration Status
        </h3>

        {loading ? (
          <LoadingSpinner text="Checking /api/resources/status..." />
        ) : error ? (
          <div style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>{error}</div>
        ) : (
          <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: '600', marginBottom: '0.25rem' }}>
              <CheckCircle2 size={18} /> Endpoint Connected: {status?.module} (/api/resources/status)
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {status?.message}
            </div>
          </div>
        )}
      </div>

      {/* Roadmap & Developer Guidance */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Code size={20} style={{ color: 'var(--accent-cyan)' }} />
          Developer 2 Roadmap & Extension Guide
        </h3>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>
          This page represents the dedicated placeholder shell for <strong>Resource Sharing</strong>. The shared Mongoose database connection, user profiles, and contribution credit system are pre-configured.
        </p>

        <div className="grid-2">
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Package size={16} style={{ color: 'var(--accent-cyan)' }} /> Features to Implement Here:
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.88rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>• Textbook lending, borrowing, and donation listings</li>
              <li>• Lab equipment, scientific calculators, and charger sharing</li>
              <li>• Item availability status and return duration tracking</li>
              <li>• Integration with User Contribution Credit balance</li>
              <li>• Peer-to-peer request confirmation workflow</li>
            </ul>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Code size={16} style={{ color: 'var(--accent-purple)' }} /> File Ownership for Developer 2:
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>• <strong>Frontend UI:</strong> <code>client/src/pages/modules/ResourceSharingPage.jsx</code></li>
              <li>• <strong>Backend Routes:</strong> <code>server/routes/modules/resourceRoutes.js</code></li>
              <li>• <strong>Database Models:</strong> <code>server/models/modules/ResourceItem.js</code></li>
              <li>• <strong>API Endpoint:</strong> <code>/api/resources/*</code></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceSharingPage;
