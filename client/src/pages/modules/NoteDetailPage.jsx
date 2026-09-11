import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../services/api';
import {
  FileText,
  Download,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Building2,
  GraduationCap,
  Calendar,
  BookOpen,
  ArrowLeft,
  ExternalLink,
  Tag,
  CheckCircle2,
  AlertCircle,
  Layers,
  Sparkles
} from 'lucide-react';
import Badge from '../../components/common/Badge';
import Alert from '../../components/common/Alert';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const NoteDetailPage = () => {
  const { id } = useParams();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [voting, setVoting] = useState(false);
  const [voteFeedback, setVoteFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    const fetchNoteDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await API.get(`/notes/${id}`);
        if (res.data && res.data.success) {
          setNote(res.data.note);
        } else {
          setError('Resource not found or failed to load.');
        }
      } catch (err) {
        console.error('Error fetching resource details:', err);
        if (err.response && err.response.status === 404) {
          setError('The requested academic resource could not be found.');
        } else {
          setError(
            err.response?.data?.message ||
            'Unable to load resource details. Please verify the URL or try again later.'
          );
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchNoteDetails();
    } else {
      setError('Invalid resource ID provided.');
      setLoading(false);
    }
  }, [id]);

  // Handle voting interaction (Upvote / Downvote toggle)
  const handleVote = async (type) => {
    if (voting || !note) return;

    setVoting(true);
    setVoteFeedback({ type: '', message: '' });

    try {
      const res = await API.put(`/notes/${id}/vote`, { type });
      if (res.data && res.data.success) {
        // Immediate state update from authoritative backend response
        setNote((prev) => ({
          ...prev,
          upvoteCount: res.data.upvoteCount,
          downvoteCount: res.data.downvoteCount,
          score: res.data.score,
          userVote: res.data.userVote
        }));

        setVoteFeedback({
          type: 'success',
          message: res.data.message || 'Vote recorded!'
        });

        // Clear feedback after 3 seconds
        setTimeout(() => {
          setVoteFeedback({ type: '', message: '' });
        }, 3000);
      }
    } catch (err) {
      console.error('Error voting on resource:', err);
      setVoteFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update vote. Please try again.'
      });
    } finally {
      setVoting(false);
    }
  };

  // Handle download / access action
  const handleDownload = async () => {
    if (!note || !note.fileUrl) return;

    setDownloading(true);
    try {
      const res = await API.post(`/notes/${id}/download`);
      if (res.data && res.data.success) {
        setNote((prev) => ({
          ...prev,
          downloads: res.data.downloads ?? (prev.downloads + 1)
        }));
      }
    } catch (err) {
      console.warn('Could not record download metric:', err);
    } finally {
      setDownloading(false);
      window.open(note.fileUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Format creation date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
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

  if (loading) {
    return (
      <div className="page-wrapper" style={{ padding: '4rem 2rem' }}>
        <LoadingSpinner text="Fetching resource details..." />
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="page-wrapper">
        <Link
          to="/notes"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
            marginBottom: '1.5rem'
          }}
        >
          <ArrowLeft size={16} /> Back to NoteShare
        </Link>

        <div
          className="glass-card"
          style={{
            textAlign: 'center',
            padding: '3.5rem 2rem',
            border: '1px solid rgba(239, 68, 68, 0.3)'
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.12)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--danger)',
              marginBottom: '1rem'
            }}
          >
            <AlertCircle size={30} />
          </div>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Resource Not Found</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '450px', margin: '0 auto 1.5rem auto' }}>
            {error || 'The academic study resource you requested could not be located.'}
          </p>

          <Link to="/notes" className="btn btn-primary">
            <ArrowLeft size={16} /> Return to NoteShare Library
          </Link>
        </div>
      </div>
    );
  }

  const typeStyle = getResourceTypeColor(note.resourceType);
  const upvoteCount = note.upvoteCount ?? (note.upvotes ? note.upvotes.length : 0);
  const downvoteCount = note.downvoteCount ?? (note.downvotes ? note.downvotes.length : 0);
  const score = note.score ?? (upvoteCount - downvoteCount);
  const userVote = note.userVote || null;

  return (
    <div className="page-wrapper">
      {/* Navigation Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        <Link to="/notes" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
          <ArrowLeft size={16} /> NoteShare
        </Link>
        <span style={{ color: 'var(--text-dim)' }}>/</span>
        <span style={{ color: 'var(--text-muted)' }}>{note.department}</span>
        <span style={{ color: 'var(--text-dim)' }}>/</span>
        <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>{note.subject}</span>
      </div>

      {/* Hero Header Card */}
      <div
        className="glass-card"
        style={{
          marginBottom: '2rem',
          borderLeft: `4px solid ${typeStyle.text}`,
          background: 'linear-gradient(135deg, rgba(26, 32, 53, 0.85) 0%, rgba(15, 23, 42, 0.95) 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem' }}>
          <div style={{ flex: 1, minWidth: '300px' }}>
            {/* Meta Tags */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  backgroundColor: typeStyle.bg,
                  color: typeStyle.text,
                  border: `1px solid ${typeStyle.border}`
                }}
              >
                <FileText size={14} />
                {note.resourceType}
              </span>

              {note.courseCode && (
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    color: 'var(--accent-cyan)',
                    background: 'rgba(6, 182, 212, 0.1)',
                    padding: '0.25rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid rgba(6, 182, 212, 0.25)'
                  }}
                >
                  {note.courseCode}
                </span>
              )}

              <Badge variant="primary">
                Free Academic Material
              </Badge>
            </div>

            {/* Title */}
            <h1 style={{ fontSize: '2rem', marginBottom: '0.65rem', lineHeight: '1.3' }}>
              {note.title}
            </h1>

            {/* Subject info */}
            <div
              style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap'
              }}
            >
              <BookOpen size={18} />
              <span>{note.subject}</span>
              {note.unit && note.unit !== 'All Units' && (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>
                  • {note.unit}
                </span>
              )}
            </div>
          </div>

          {/* Direct Download/View Action Banner */}
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.25)',
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              minWidth: '220px',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              Resource File: <strong>{note.fileType || 'PDF'}</strong> {note.fileSize ? `(${note.fileSize})` : ''}
            </div>

            <button
              onClick={handleDownload}
              disabled={downloading}
              className="btn btn-primary"
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, var(--credits-green) 0%, var(--primary) 100%)',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
                padding: '0.8rem 1.25rem'
              }}
            >
              {downloading ? (
                <span>Accessing File...</span>
              ) : (
                <>
                  <Download size={18} />
                  <span>Download / View</span>
                </>
              )}
            </button>

            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
              Opens in secure external viewer
            </div>
          </div>
        </div>
      </div>

      {/* Vote Feedback Alert */}
      {voteFeedback.message && (
        <Alert
          type={voteFeedback.type}
          message={voteFeedback.message}
          onClose={() => setVoteFeedback({ type: '', message: '' })}
        />
      )}

      {/* Main Content Layout Grid */}
      <div className="grid-2" style={{ gridTemplateColumns: '2fr 1fr', alignItems: 'flex-start' }}>
        {/* Left Column: Description & Tags */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Description Section */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers size={18} style={{ color: 'var(--accent-purple)' }} />
              Resource Description & Overview
            </h3>

            {note.description ? (
              <p
                style={{
                  color: 'var(--text-main)',
                  fontSize: '0.95rem',
                  lineHeight: '1.7',
                  whiteSpace: 'pre-wrap'
                }}
              >
                {note.description}
              </p>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.9rem' }}>
                No detailed description provided for this academic resource.
              </p>
            )}

            {/* Tags */}
            {note.tags && note.tags.length > 0 && (
              <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Tag size={14} /> Subject & Keyword Tags:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {note.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.8rem',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '9999px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-muted)'
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Access Link & Verification Box */}
          <div className="glass-card" style={{ border: '1px solid rgba(16, 185, 129, 0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <CheckCircle2 size={20} style={{ color: 'var(--success)' }} />
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>Study Material Link Verified</h3>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: '1.5' }}>
              This study resource is hosted on cloud storage and verified for academic use within CampusLoop.
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                background: 'rgba(0, 0, 0, 0.25)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: '0.85rem',
                overflow: 'hidden'
              }}
            >
              <span
                style={{
                  color: 'var(--text-dim)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  marginRight: '1rem'
                }}
              >
                {note.fileUrl}
              </span>
              <button
                onClick={handleDownload}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
              >
                <ExternalLink size={14} /> Open Link
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Voting & Ratings, Academic Metadata, Uploader */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Interactive Voting & Quality Rating Card */}
          <div
            className="glass-card"
            style={{
              border: userVote === 'upvote'
                ? '1px solid rgba(16, 185, 129, 0.5)'
                : userVote === 'downvote'
                ? '1px solid rgba(239, 68, 68, 0.5)'
                : '1px solid var(--border-color)',
              boxShadow: userVote === 'upvote'
                ? '0 0 20px rgba(16, 185, 129, 0.15)'
                : userVote === 'downvote'
                ? '0 0 20px rgba(239, 68, 68, 0.15)'
                : 'none'
            }}
          >
            <h3 style={{ fontSize: '1.05rem', marginBottom: '0.85rem', color: 'var(--text-main)' }}>
              Peer Rating & Voting
            </h3>

            {/* Net Score Highlight */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1rem',
                background: 'rgba(0, 0, 0, 0.25)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1rem',
                border: '1px solid var(--border-color)'
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: '600' }}>
                  Community Score
                </div>
                <div
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: '800',
                    fontFamily: 'var(--font-heading)',
                    color: score > 0 ? 'var(--credits-green)' : score < 0 ? 'var(--danger)' : 'var(--text-main)'
                  }}
                >
                  {score > 0 ? `+${score}` : score}
                </div>
              </div>

              <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <div><strong>{upvoteCount}</strong> upvotes</div>
                <div><strong>{downvoteCount}</strong> downvotes</div>
              </div>
            </div>

            {/* Upvote / Downvote Interactive Controls */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
              {/* Upvote Button */}
              <button
                onClick={() => handleVote('upvote')}
                disabled={voting}
                className="btn"
                style={{
                  padding: '0.75rem',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  borderRadius: 'var(--radius-md)',
                  cursor: voting ? 'not-allowed' : 'pointer',
                  border: userVote === 'upvote'
                    ? '1px solid rgba(16, 185, 129, 0.6)'
                    : '1px solid var(--border-color)',
                  backgroundColor: userVote === 'upvote'
                    ? 'rgba(16, 185, 129, 0.2)'
                    : 'rgba(255, 255, 255, 0.04)',
                  color: userVote === 'upvote'
                    ? '#34d399'
                    : 'var(--text-main)',
                  boxShadow: userVote === 'upvote'
                    ? '0 0 14px rgba(16, 185, 129, 0.25)'
                    : 'none',
                  transition: 'var(--transition-fast)'
                }}
                title={userVote === 'upvote' ? 'Click to remove upvote' : 'Upvote this helpful resource'}
              >
                <ThumbsUp
                  size={18}
                  style={{
                    fill: userVote === 'upvote' ? '#34d399' : 'none',
                    color: userVote === 'upvote' ? '#34d399' : 'currentColor'
                  }}
                />
                <span>Upvote ({upvoteCount})</span>
              </button>

              {/* Downvote Button */}
              <button
                onClick={() => handleVote('downvote')}
                disabled={voting}
                className="btn"
                style={{
                  padding: '0.75rem',
                  fontSize: '0.9rem',
                  fontWeight: '700',
                  borderRadius: 'var(--radius-md)',
                  cursor: voting ? 'not-allowed' : 'pointer',
                  border: userVote === 'downvote'
                    ? '1px solid rgba(239, 68, 68, 0.6)'
                    : '1px solid var(--border-color)',
                  backgroundColor: userVote === 'downvote'
                    ? 'rgba(239, 68, 68, 0.2)'
                    : 'rgba(255, 255, 255, 0.04)',
                  color: userVote === 'downvote'
                    ? '#f87171'
                    : 'var(--text-main)',
                  boxShadow: userVote === 'downvote'
                    ? '0 0 14px rgba(239, 68, 68, 0.25)'
                    : 'none',
                  transition: 'var(--transition-fast)'
                }}
                title={userVote === 'downvote' ? 'Click to remove downvote' : 'Downvote this resource'}
              >
                <ThumbsDown
                  size={18}
                  style={{
                    fill: userVote === 'downvote' ? '#f87171' : 'none',
                    color: userVote === 'downvote' ? '#f87171' : 'currentColor'
                  }}
                />
                <span>Downvote ({downvoteCount})</span>
              </button>
            </div>

            {/* Voting Status Helper Text */}
            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', textAlign: 'center', lineHeight: '1.4' }}>
              {userVote === 'upvote' ? (
                <span style={{ color: '#34d399', fontWeight: '600' }}>
                  ✓ You upvoted this resource (Click again to withdraw)
                </span>
              ) : userVote === 'downvote' ? (
                <span style={{ color: '#f87171', fontWeight: '600' }}>
                  ✕ You downvoted this resource (Click again to withdraw)
                </span>
              ) : (
                'Vote to help other students find the most useful study materials.'
              )}
            </div>
          </div>

          {/* Academic Metadata Card */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: 'var(--text-main)' }}>
              Course Information
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.88rem' }}>
              <div>
                <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600', marginBottom: '0.2rem' }}>
                  Department
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-main)', fontWeight: '600' }}>
                  <Building2 size={16} style={{ color: 'var(--accent-cyan)' }} />
                  {note.department}
                </div>
              </div>

              <div>
                <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600', marginBottom: '0.2rem' }}>
                  Year & Semester
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-main)', fontWeight: '600' }}>
                  <GraduationCap size={16} style={{ color: 'var(--accent-purple)' }} />
                  {note.year} {note.semester && note.semester !== 'All Semesters' ? `• ${note.semester}` : ''}
                </div>
              </div>

              <div>
                <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600', marginBottom: '0.2rem' }}>
                  Coverage / Unit
                </div>
                <div style={{ color: 'var(--text-main)', fontWeight: '600' }}>
                  {note.unit || 'All Units'}
                </div>
              </div>
            </div>
          </div>

          {/* Uploader Card */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: 'var(--text-main)' }}>
              Uploader Profile
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--primary) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '1.1rem',
                  color: '#fff'
                }}
              >
                {note.uploadedBy?.name ? note.uploadedBy.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <div style={{ fontWeight: '700', color: 'var(--text-main)', fontSize: '0.95rem' }}>
                  {note.uploadedBy?.name || 'Student Uploader'}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  {note.uploadedBy?.department || 'Campus Student'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-dim)', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
              <Calendar size={14} />
              <span>Published on {formatDate(note.createdAt)}</span>
            </div>
          </div>

          {/* Traffic Metrics Card */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: 'var(--text-main)' }}>
              Traffic & Usage
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div
                style={{
                  background: 'rgba(0, 0, 0, 0.2)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'center',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', color: 'var(--accent-cyan)', marginBottom: '0.2rem' }}>
                  <Eye size={16} />
                  <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>Views</span>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-main)' }}>
                  {note.views || 0}
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(0, 0, 0, 0.2)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'center',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', color: 'var(--success)', marginBottom: '0.2rem' }}>
                  <Download size={16} />
                  <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>Downloads</span>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-main)' }}>
                  {note.downloads || 0}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteDetailPage;
