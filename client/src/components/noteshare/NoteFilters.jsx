import React from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  RotateCcw,
  BookOpen,
  Building2,
  GraduationCap,
  Layers,
  X
} from 'lucide-react';

const DEPARTMENTS = [
  'All Departments',
  'Computer Science & Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Information Technology',
  'Business & Economics',
  'Basic Sciences',
  'Humanities & Social Sciences',
  'Other'
];

const YEARS = [
  'All Years',
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
  'Faculty/Staff'
];

const SEMESTERS = [
  'All Semesters',
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8'
];

const RESOURCE_TYPES = [
  'All Types',
  'Lecture Notes',
  'Previous Year Question Paper',
  'Study Material',
  'Lab Manual',
  'Syllabus',
  'Handwritten Notes',
  'Assignment Solutions',
  'Reference Book',
  'Other'
];

const UNITS = [
  'All Units',
  'Unit 1',
  'Unit 2',
  'Unit 3',
  'Unit 4',
  'Unit 5',
  'Full Syllabus'
];

const SORT_OPTIONS = [
  { value: 'newest', label: '⚡ Newest Uploads' },
  { value: 'most-viewed', label: '👁 Most Viewed' },
  { value: 'most-downloaded', label: '📥 Most Downloaded' },
  { value: 'score', label: '⭐ Highest Rated' },
  { value: 'trending', label: '🔥 Trending' }
];

const NoteFilters = ({ filters, onFilterChange, onResetFilters }) => {
  const hasActiveFilters =
    Boolean(filters.search) ||
    (filters.department && filters.department !== 'All Departments') ||
    (filters.year && filters.year !== 'All Years') ||
    (filters.semester && filters.semester !== 'All Semesters') ||
    (filters.resourceType && filters.resourceType !== 'All Types') ||
    (filters.unit && filters.unit !== 'All Units') ||
    (filters.sort && filters.sort !== 'newest');

  return (
    <div
      className="glass-card"
      style={{
        marginBottom: '2rem',
        padding: '1.5rem',
        border: '1px solid var(--border-color)'
      }}
    >
      {/* Search Bar & Primary Actions */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1rem',
          marginBottom: '1.25rem'
        }}
      >
        {/* Keyword Search Input */}
        <div style={{ position: 'relative' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-dim)'
            }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem', paddingRight: filters.search ? '2.5rem' : '1rem' }}
            placeholder="Search by title, subject, course code (e.g. CS301), tags..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange('search', '')}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-dim)',
                cursor: 'pointer',
                padding: '4px'
              }}
              title="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Sort Selector */}
        <div style={{ position: 'relative' }}>
          <ArrowUpDown
            size={18}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--accent-purple)'
            }}
          />
          <select
            className="form-select"
            style={{ paddingLeft: '2.5rem' }}
            value={filters.sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Advanced Filter Row (Department, Year, Semester, Type, Unit) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '0.85rem',
          alignItems: 'center'
        }}
      >
        {/* Department Filter */}
        <div>
          <label className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>
            Department
          </label>
          <select
            className="form-select"
            style={{ fontSize: '0.85rem', padding: '0.6rem 0.85rem' }}
            value={filters.department}
            onChange={(e) => onFilterChange('department', e.target.value)}
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Year Filter */}
        <div>
          <label className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>
            Academic Year
          </label>
          <select
            className="form-select"
            style={{ fontSize: '0.85rem', padding: '0.6rem 0.85rem' }}
            value={filters.year}
            onChange={(e) => onFilterChange('year', e.target.value)}
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Semester Filter */}
        <div>
          <label className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>
            Semester
          </label>
          <select
            className="form-select"
            style={{ fontSize: '0.85rem', padding: '0.6rem 0.85rem' }}
            value={filters.semester}
            onChange={(e) => onFilterChange('semester', e.target.value)}
          >
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>
                {sem}
              </option>
            ))}
          </select>
        </div>

        {/* Resource Type Filter */}
        <div>
          <label className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>
            Resource Type
          </label>
          <select
            className="form-select"
            style={{ fontSize: '0.85rem', padding: '0.6rem 0.85rem' }}
            value={filters.resourceType}
            onChange={(e) => onFilterChange('resourceType', e.target.value)}
          >
            {RESOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Unit Filter */}
        <div>
          <label className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>
            Unit / Module
          </label>
          <select
            className="form-select"
            style={{ fontSize: '0.85rem', padding: '0.6rem 0.85rem' }}
            value={filters.unit}
            onChange={(e) => onFilterChange('unit', e.target.value)}
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Clear Filters Indicator */}
      {hasActiveFilters && (
        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem'
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
            Active filters applied
          </span>

          <button
            onClick={onResetFilters}
            className="btn btn-secondary"
            style={{
              padding: '0.35rem 0.75rem',
              fontSize: '0.8rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <RotateCcw size={13} />
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default NoteFilters;
