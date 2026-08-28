import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import {
  FileText,
  PlusCircle,
  BookOpen,
  HelpCircle,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  GraduationCap
} from 'lucide-react';
import Badge from '../../components/common/Badge';
import Alert from '../../components/common/Alert';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import NoteCard from '../../components/noteshare/NoteCard';
import NoteFilters from '../../components/noteshare/NoteFilters';

const INITIAL_FILTERS = {
  search: '',
  department: 'All Departments',
  year: 'All Years',
  semester: 'All Semesters',
  resourceType: 'All Types',
  unit: 'All Units',
  sort: 'newest'
};

const CATEGORY_TABS = [
  { label: 'All Resources', type: 'All Types' },
  { label: 'Lecture Notes', type: 'Lecture Notes' },
  { label: 'PYQ Papers', type: 'Previous Year Question Paper' },
  { label: 'Lab Manuals', type: 'Lab Manual' },
  { label: 'Study Materials', type: 'Study Material' }
];

const NoteSharePage = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  // Fetch notes from Express API
  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.department && filters.department !== 'All Departments') params.department = filters.department;
      if (filters.year && filters.year !== 'All Years') params.year = filters.year;
      if (filters.semester && filters.semester !== 'All Semesters') params.semester = filters.semester;
      if (filters.resourceType && filters.resourceType !== 'All Types') params.resourceType = filters.resourceType;
      if (filters.unit && filters.unit !== 'All Units') params.unit = filters.unit;
      if (filters.sort) params.sort = filters.sort;

      const res = await API.get('/notes', { params });
      if (res.data && res.data.success) {
        setNotes(res.data.notes || []);
      } else {
        setNotes([]);
      }
    } catch (err) {
      console.error('Error fetching academic notes:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load academic resources. Please check your network connection.'
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    // Fetch on filter or search updates (debounced for search keystrokes)
    const timeoutId = setTimeout(() => {
      fetchNotes();
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [fetchNotes]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="page-wrapper">
      {/* Navigation Breadcrumb */}
      <Link
        to="/dashboard"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          marginBottom: '1.25rem'
        }}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

      {/* NoteShare Hero Header */}
      <div
        className="glass-card"
        style={{
          marginBottom: '2rem',
          borderLeft: '4px solid var(--accent-purple)',
          background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.6) 0%, rgba(15, 23, 42, 0.95) 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '200px',
            height: '200px',
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1.5rem'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-primary" style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                Academic Knowledge Hub
              </span>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>• Module 3</span>
            </div>

            <h1
              style={{
                fontSize: '2.1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '0.5rem'
              }}
            >
              <FileText style={{ color: 'var(--accent-purple)' }} />
              NoteShare + Discussion Forum
            </h1>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '680px' }}>
              Discover, download, and share peer-verified lecture notes, previous-year question papers (PYQs), and syllabus materials across all university departments.
            </p>
          </div>

          {/* Action Header Items */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem' }}>
            <Badge variant="primary">
              Free Academic Access (0 Credits)
            </Badge>

            <Link
              to="/notes/upload"
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--primary) 100%)',
                boxShadow: '0 4px 14px rgba(168, 85, 247, 0.35)',
                fontSize: '0.95rem',
                padding: '0.75rem 1.25rem'
              }}
              title="Upload study material or notes"
            >
              <PlusCircle size={18} />
              Upload Resource
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Resource Category Pills */}
      <div
        style={{
          display: 'flex',
          gap: '0.65rem',
          marginBottom: '1.5rem',
          overflowX: 'auto',
          paddingBottom: '0.25rem'
        }}
      >
        {CATEGORY_TABS.map((tab) => {
          const isActive = filters.resourceType === tab.type;
          return (
            <button
              key={tab.type}
              onClick={() => handleFilterChange('resourceType', tab.type)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 1rem',
                borderRadius: '9999px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
                border: isActive
                  ? '1px solid var(--accent-purple)'
                  : '1px solid var(--border-color)',
                backgroundColor: isActive
                  ? 'rgba(168, 85, 247, 0.2)'
                  : 'rgba(255, 255, 255, 0.03)',
                color: isActive ? 'var(--text-main)' : 'var(--text-muted)',
                transition: 'var(--transition-fast)'
              }}
            >
              <BookOpen size={14} style={{ color: isActive ? 'var(--accent-purple)' : 'inherit' }} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Component */}
      <NoteFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
      />

      {/* Error Alert */}
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {/* Results Header Count */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem'
        }}
      >
        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '600' }}>
          {!loading && (
            <span>
              Showing <span style={{ color: 'var(--text-main)' }}>{notes.length}</span> {notes.length === 1 ? 'academic resource' : 'academic resources'}
            </span>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ padding: '3rem 0' }}>
          <LoadingSpinner text="Searching and loading academic materials..." />
        </div>
      )}

      {/* Empty State */}
      {!loading && notes.length === 0 && (
        <div
          className="glass-card"
          style={{
            textAlign: 'center',
            padding: '3.5rem 2rem',
            border: '1px dashed var(--border-color)'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'rgba(168, 85, 247, 0.12)',
              border: '1px solid rgba(168, 85, 247, 0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-purple)',
              marginBottom: '1.25rem'
            }}
          >
            <BookOpen size={32} />
          </div>

          <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>No Academic Resources Found</h3>
          <p
            style={{
              color: 'var(--text-muted)',
              fontSize: '0.9rem',
              maxWidth: '480px',
              margin: '0 auto 1.5rem auto',
              lineHeight: '1.5'
            }}
          >
            We couldn't find any study materials matching your current search query and filters. Try adjusting your search term or clearing department and year filters.
          </p>

          <button
            onClick={handleResetFilters}
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <RotateCcw size={15} />
            Reset All Filters
          </button>
        </div>
      )}

      {/* Resource Cards Grid */}
      {!loading && notes.length > 0 && (
        <div className="grid-3" style={{ alignItems: 'stretch' }}>
          {notes.map((note) => (
            <NoteCard key={note._id || note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
};

export default NoteSharePage;
