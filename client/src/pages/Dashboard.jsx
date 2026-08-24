import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import {
  ShoppingBag,
  BookOpen,
  FileText,
  Coins,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  Layers,
  GraduationCap,
  Building2,
} from 'lucide-react';
import Badge from '../components/common/Badge';

const Dashboard = () => {
  const { user, refreshUser } = useAuth();
  const [apiHealth, setApiHealth] = useState({ loading: true, status: null });

  useEffect(() => {
    // Refresh user balance on dashboard visit
    refreshUser();

    // Check system API status
    API.get('/')
      .then((res) => setApiHealth({ loading: false, status: res.data }))
      .catch(() => setApiHealth({ loading: false, status: null }));
  }, []);

  return (
    <div className="page-wrapper">
      {/* Welcome Banner */}
      <div
        className="glass-card"
        style={{
          marginBottom: '2rem',
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)',
          border: '1px solid var(--border-highlight)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-40px',
            right: '-40px',
            width: '180px',
            height: '180px',
            background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-primary">Student Portal</span>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>• {user?.role?.toUpperCase()}</span>
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Welcome back, <span className="gradient-text">{user?.name}</span>!
            </h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Building2 size={16} style={{ color: 'var(--accent-cyan)' }} /> {user?.department}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <GraduationCap size={16} style={{ color: 'var(--accent-purple)' }} /> {user?.year}
              </span>
            </div>
          </div>

          {/* Contribution Credits Highlight Card */}
          <div
            style={{
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.25rem 1.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1.25rem',
              minWidth: '240px',
            }}
          >
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                background: 'var(--credits-glow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--credits-green)',
                boxShadow: '0 4px 16px rgba(16, 185, 129, 0.2)',
              }}
            >
              <Coins size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
                Contribution Credits
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: '800', color: 'var(--credits-green)', fontFamily: 'var(--font-heading)' }}>
                {user?.contributionCredits ?? 100}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Module Selection Header */}
      <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>CampusLoop Ecosystem Modules</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Select a module to launch. All modules share authentication, user database, and contribution credits.
          </p>
        </div>
        <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
          Unified Foundation v0.1
        </span>
      </div>

      {/* The 3 Core Module Launch Cards */}
      <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
        {/* Module 1: Campus Assist */}
        <div className="glass-card glass-card-interactive" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(99, 102, 241, 0.15)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
              }}
            >
              <ShoppingBag size={24} />
            </div>
            <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
              Dev 1 Workspace
            </span>
          </div>

          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>1. Campus Assist</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', flex: 1, marginBottom: '1.25rem' }}>
            Peer-to-peer physical assistance on campus. Request canteen buying, printout delivery, parcel pickup, and small errands.
          </p>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            ⚡ Utilizes Contribution Credits & location matching
          </div>

          <Link to="/assist" className="btn btn-primary" style={{ width: '100%' }}>
            Enter Campus Assist
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Module 2: Resource Sharing */}
        <div className="glass-card glass-card-interactive" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(6, 182, 212, 0.15)',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-cyan)',
              }}
            >
              <BookOpen size={24} />
            </div>
            <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
              Dev 2 Workspace
            </span>
          </div>

          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>2. Resource Sharing</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', flex: 1, marginBottom: '1.25rem' }}>
            Request, lend, borrow, donate or exchange physical campus resources including textbooks, lab gear, calculators & chargers.
          </p>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            ⚡ Integrated with Contribution Credit system
          </div>

          <Link to="/resources" className="btn btn-outline" style={{ width: '100%' }}>
            Enter Resource Sharing
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Module 3: NoteShare + Discussion */}
        <div className="glass-card glass-card-interactive" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(168, 85, 247, 0.15)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-purple)',
              }}
            >
              <FileText size={24} />
            </div>
            <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
              Dev 3 Workspace
            </span>
          </div>

          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>3. NoteShare + Forum</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', flex: 1, marginBottom: '1.25rem' }}>
            Academic knowledge hub. Share & discover lecture notes, PDFs, previous year question papers, and join course discussions.
          </p>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            📖 Free academic access (No credit cost)
          </div>

          <Link to="/notes" className="btn btn-secondary" style={{ width: '100%' }}>
            Enter NoteShare Forum
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Common Foundation & Architecture Summary */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={20} style={{ color: 'var(--primary)' }} />
          Foundation Architecture & System Status
        </h3>

        <div className="grid-2">
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-main)' }}>
              Backend & Database Status
            </div>
            <ul style={{ listStyle: 'none', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={15} style={{ color: 'var(--success)' }} />
                Express Backend API: Operational
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={15} style={{ color: 'var(--success)' }} />
                MongoDB Atlas Connection: Connected
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={15} style={{ color: 'var(--success)' }} />
                JWT Auth & Password Security: Enabled
              </li>
            </ul>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-main)' }}>
              Developer Workspace Guidelines
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Developers 1, 2, and 3 can independently extend their respective module folders without altering core auth logic or database schemas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
