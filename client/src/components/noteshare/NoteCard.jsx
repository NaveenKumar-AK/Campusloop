import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Eye,
  Download,
  ThumbsUp,
  ThumbsDown,
  Building2,
  GraduationCap,
  Calendar,
  BookOpen,
  ArrowRight,
  Sparkles
} from 'lucide-react';

const NoteCard = ({ note }) => {
  if (!note) return null;

  const noteId = note._id || note.id;

  // Format creation date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Color helper for resource types
  const getResourceTypeColor = (type) => {
    switch (type) {
      case 'Previous Year Question Paper':
        return { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' };
      case 'Lab Manual':
        return { bg: 'rgba(6, 182, 212, 0.15)', text: '#22d3ee', border: 'rgba(6, 182, 212, 0.3)' };
      case 'Study Material':
        return { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.3)' };
      case 'Lecture Notes':
      default:
        return { bg: 'rgba(168, 85, 247, 0.15)', text: '#c084fc', border: 'rgba(168, 85, 247, 0.3)' };
    }
  };

  const typeStyle = getResourceTypeColor(note.resourceType);
  const upvoteCount = note.upvoteCount ?? (note.upvotes ? note.upvotes.length : 0);
  const downvoteCount = note.downvoteCount ?? (note.downvotes ? note.downvotes.length : 0);
  const score = note.score ?? (upvoteCount - downvoteCount);

  return (
    <div
      className="glass-card glass-card-interactive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
        padding: '1.5rem',
        border: '1px solid var(--border-color)',
        transition: 'var(--transition-normal)'
      }}
    >
      {/* Top Meta Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '1rem',
          flexWrap: 'wrap'
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.25rem 0.65rem',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: '600',
            backgroundColor: typeStyle.bg,
            color: typeStyle.text,
            border: `1px solid ${typeStyle.border}`
          }}
        >
          <FileText size={13} />
          {note.resourceType || 'Resource'}
        </span>

        {note.courseCode && (
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: '700',
              color: 'var(--accent-cyan)',
              background: 'rgba(6, 182, 212, 0.1)',
              padding: '0.2rem 0.55rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(6, 182, 212, 0.25)'
            }}
          >
            {note.courseCode}
          </span>
        )}
      </div>

      {/* Title with Link to details */}
      <h3 style={{ fontSize: '1.2rem', lineHeight: '1.4', marginBottom: '0.4rem' }}>
        <Link
          to={`/notes/${noteId}`}
          style={{
            color: 'var(--text-main)',
            textDecoration: 'none'
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--primary)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-main)')}
        >
          {note.title}
        </Link>
      </h3>

      {/* Subject & Unit Info */}
      <div
        style={{
          fontSize: '0.88rem',
          fontWeight: '600',
          color: 'var(--primary)',
          marginBottom: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          flexWrap: 'wrap'
        }}
      >
        <BookOpen size={15} />
        <span>{note.subject}</span>
        {note.unit && note.unit !== 'All Units' && (
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '500' }}>
            • {note.unit}
          </span>
        )}
      </div>

      {/* Description */}
      {note.description && (
        <p
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            lineHeight: '1.5',
            marginBottom: '1rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            flex: 1
          }}
        >
          {note.description}
        </p>
      )}

      {/* Academic Context (Dept, Year, Semester) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem',
          fontSize: '0.8rem',
          color: 'var(--text-dim)',
          marginBottom: '1.25rem',
          padding: '0.65rem 0.85rem',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(0, 0, 0, 0.2)',
          border: '1px solid rgba(255, 255, 255, 0.04)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Building2 size={14} style={{ color: 'var(--accent-cyan)' }} />
          <span>{note.department}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <GraduationCap size={14} style={{ color: 'var(--accent-purple)' }} />
          <span>{note.year} {note.semester && note.semester !== 'All Semesters' ? `• ${note.semester}` : ''}</span>
        </div>
      </div>

      {/* Uploader Details */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '0.75rem',
          borderTop: '1px solid var(--border-color)',
          marginBottom: '0.75rem',
          fontSize: '0.8rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--primary) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '700',
              fontSize: '0.75rem',
              color: '#fff'
            }}
          >
            {note.uploadedBy?.name ? note.uploadedBy.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <span style={{ color: 'var(--text-main)', fontWeight: '600', display: 'block' }}>
              {note.uploadedBy?.name || 'Anonymous Student'}
            </span>
          </div>
        </div>

        <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Calendar size={13} />
          <span>{formatDate(note.createdAt)}</span>
        </div>
      </div>

      {/* Engagement Footer (Views, Downloads, Votes & Details Link) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '0.5rem',
          fontSize: '0.8rem',
          color: 'var(--text-muted)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }} title="Total Views">
            <Eye size={14} style={{ color: 'var(--accent-cyan)' }} />
            <span>{note.views || 0}</span>
          </span>

          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }} title="Total Downloads">
            <Download size={14} style={{ color: 'var(--success)' }} />
            <span>{note.downloads || 0}</span>
          </span>

          {/* Voting Badge */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.75rem',
              fontWeight: '700',
              color: score >= 0 ? 'var(--credits-green)' : 'var(--danger)'
            }}
            title={`${upvoteCount} upvotes, ${downvoteCount} downvotes`}
          >
            <ThumbsUp size={12} />
            <span>{score > 0 ? `+${score}` : score}</span>
          </span>
        </div>

        {/* View Details Action Link */}
        <Link
          to={`/notes/${noteId}`}
          className="btn btn-secondary"
          style={{
            padding: '0.35rem 0.75rem',
            fontSize: '0.78rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem'
          }}
        >
          <span>Details</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
};

export default NoteCard;
