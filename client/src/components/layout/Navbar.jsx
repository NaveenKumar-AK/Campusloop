import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Coins, User, LogOut, LayoutDashboard, ShoppingBag, BookOpen, FileText } from 'lucide-react';
import Badge from '../common/Badge';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header
      style={{
        background: 'rgba(17, 24, 39, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
      }}
    >
      <div
        style={{
          maxWidth: '1300px',
          margin: '0 auto',
          padding: '0.85rem 2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-purple) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '800',
              fontSize: '1.2rem',
              color: '#fff',
              boxShadow: '0 4px 12px var(--primary-glow)',
            }}
          >
            CL
          </div>
          <div>
            <span style={{ fontSize: '1.25rem', fontWeight: '800', fontFamily: 'var(--font-heading)' }} className="gradient-text">
              CampusLoop
            </span>
            <span
              style={{
                fontSize: '0.65rem',
                display: 'block',
                color: 'var(--text-muted)',
                fontWeight: '600',
                letterSpacing: '0.05em',
                marginTop: '-3px',
              }}
            >
              FOUNDATION v0.1
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        {isAuthenticated && (
          <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Link
              to="/dashboard"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                fontWeight: '600',
                color: isActive('/dashboard') ? 'var(--text-main)' : 'var(--text-muted)',
                backgroundColor: isActive('/dashboard') ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              }}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </Link>
            <Link
              to="/assist"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                fontWeight: '600',
                color: isActive('/assist') ? 'var(--text-main)' : 'var(--text-muted)',
                backgroundColor: isActive('/assist') ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              }}
            >
              <ShoppingBag size={16} />
              Campus Assist
            </Link>
            <Link
              to="/resources"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                fontWeight: '600',
                color: isActive('/resources') ? 'var(--text-main)' : 'var(--text-muted)',
                backgroundColor: isActive('/resources') ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              }}
            >
              <BookOpen size={16} />
              Resource Sharing
            </Link>
            <Link
              to="/notes"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                fontWeight: '600',
                color: isActive('/notes') ? 'var(--text-main)' : 'var(--text-muted)',
                backgroundColor: isActive('/notes') ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              }}
            >
              <FileText size={16} />
              NoteShare
            </Link>
          </nav>
        )}

        {/* User Stats & Auth Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {isAuthenticated ? (
            <>
              {/* Contribution Credit Badge */}
              <Badge variant="credits" icon={Coins}>
                {user?.contributionCredits ?? 100} Credits
              </Badge>

              {/* Profile Link */}
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                }}
              >
                <User size={15} style={{ color: 'var(--primary)' }} />
                <span>{user?.name?.split(' ')[0] || 'Student'}</span>
              </Link>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="btn btn-secondary"
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
                title="Log Out"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
