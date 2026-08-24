import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { FileText, Code, Server, MessageSquare, ThumbsUp, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const NoteSharePage = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    API.get('/notes/status')
      .then((res) => {
        setStatus(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError('Failed to reach /api/notes/status backend endpoint.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="page-wrapper">
      <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      {/* Header Banner */}
      <div className="glass-card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--accent-purple)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-warning">Developer 3 Module Workspace</span>
              <span className="badge badge-primary">Module 3</span>
            </div>
            <h1 style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <FileText style={{ color: 'var(--accent-purple)' }} />
              NoteShare + Discussion Forum
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
              Academic knowledge repository and peer course discussion forum.
            </p>
          </div>

          <Badge variant="primary">
            Free Academic Access (No Credits Required)
          </Badge>
        </div>
      </div>

      {/* Backend API Connection Status Box */}
      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Server size={18} style={{ color: 'var(--accent-purple)' }} />
          Module API Integration Status
        </h3>

        {loading ? (
          <LoadingSpinner text="Checking /api/notes/status..." />
        ) : error ? (
          <div style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>{error}</div>
        ) : (
          <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: '600', marginBottom: '0.25rem' }}>
              <CheckCircle2 size={18} /> Endpoint Connected: {status?.module} (/api/notes/status)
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
          <Code size={20} style={{ color: 'var(--accent-purple)' }} />
          Developer 3 Roadmap & Extension Guide
        </h3>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>
          This page represents the dedicated placeholder shell for <strong>NoteShare + Discussion Forum</strong>. The Express router namespace, user identity state, and department/year categorizations are pre-configured.
        </p>

        <div className="grid-2">
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageSquare size={16} style={{ color: 'var(--accent-purple)' }} /> Features to Implement Here:
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.88rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>• Upload & discover lecture notes, PDFs, PYQs, and lab manuals</li>
              <li>• View & download metrics for academic resources</li>
              <li>• Upvotes / downvotes & quality ranking algorithms</li>
              <li>• Course-based discussion forum & comment threads</li>
              <li>• Filter materials by Department & Academic Year</li>
            </ul>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Code size={16} style={{ color: 'var(--primary)' }} /> File Ownership for Developer 3:
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>• <strong>Frontend UI:</strong> <code>client/src/pages/modules/NoteSharePage.jsx</code></li>
              <li>• <strong>Backend Routes:</strong> <code>server/routes/modules/notesRoutes.js</code></li>
              <li>• <strong>Database Models:</strong> <code>server/models/modules/NoteItem.js</code></li>
              <li>• <strong>API Endpoint:</strong> <code>/api/notes/*</code></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteSharePage;
