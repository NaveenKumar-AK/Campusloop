import React from 'react';
import { GitBranch, ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer
      style={{
        background: 'rgba(11, 15, 25, 0.95)',
        borderTop: '1px solid var(--border-color)',
        padding: '1.5rem 2rem',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: '1300px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          fontSize: '0.85rem',
          color: 'var(--text-muted)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>CampusLoop Foundation</span>
          <span>•</span>
          <span>Open Source Peer-to-Peer Campus Ecosystem</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldCheck size={14} style={{ color: 'var(--success)' }} /> MIT License
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <GitBranch size={14} style={{ color: 'var(--primary)' }} /> Developer Ready (3 Modules)
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
