import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import {
  FileText,
  Upload,
  ArrowLeft,
  BookOpen,
  Building2,
  GraduationCap,
  Layers,
  Link as LinkIcon,
  Tag,
  CheckCircle2,
  Sparkles,
  Info,
  X
} from 'lucide-react';
import Badge from '../../components/common/Badge';
import Alert from '../../components/common/Alert';

const DEPARTMENTS = [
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
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
  'Faculty/Staff',
  'All Years'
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

const FILE_TYPES = ['PDF', 'DOCX', 'PPT', 'ZIP', 'Link'];

const UploadNotePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    courseCode: '',
    department: user?.department || 'Computer Science & Engineering',
    year: user?.year || '1st Year',
    semester: 'All Semesters',
    unit: 'All Units',
    resourceType: 'Lecture Notes',
    fileUrl: '',
    fileType: 'PDF',
    fileSize: '',
    tags: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'courseCode' ? value.toUpperCase() : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Frontend validation
    if (!formData.title.trim()) {
      setError('Please provide a title for the resource.');
      return;
    }
    if (!formData.subject.trim()) {
      setError('Please specify the subject / course name.');
      return;
    }
    if (!formData.fileUrl.trim()) {
      setError('Please provide a valid file URL or resource link.');
      return;
    }

    setSubmitting(true);

    try {
      // Format payload (uploadedBy is intentionally NOT sent; backend binds it to req.user)
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        subject: formData.subject.trim(),
        courseCode: formData.courseCode.trim().toUpperCase(),
        department: formData.department,
        year: formData.year,
        semester: formData.semester,
        unit: formData.unit,
        resourceType: formData.resourceType,
        fileUrl: formData.fileUrl.trim(),
        fileType: formData.fileType,
        fileSize: formData.fileSize.trim(),
        tags: formData.tags.trim()
      };

      const res = await API.post('/notes', payload);

      if (res.data && res.data.success) {
        setSuccessMsg('Academic resource published successfully! Redirecting...');
        const newNoteId = res.data.note?._id || res.data.note?.id;

        // Navigate to the newly created resource detail page
        setTimeout(() => {
          if (newNoteId) {
            navigate(`/notes/${newNoteId}`);
          } else {
            navigate('/notes');
          }
        }, 600);
      } else {
        setError(res.data?.message || 'Failed to publish resource.');
        setSubmitting(false);
      }
    } catch (err) {
      console.error('Error publishing note:', err);
      setError(
        err.response?.data?.message ||
        'Failed to publish resource. Please check all fields and try again.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: '900px' }}>
      {/* Navigation Breadcrumb */}
      <Link
        to="/notes"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          marginBottom: '1.25rem'
        }}
      >
        <ArrowLeft size={16} /> Back to NoteShare Library
      </Link>

      {/* Hero Header Card */}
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
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-primary" style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                Knowledge Repository
              </span>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>• NoteShare Module</span>
            </div>

            <h1 style={{ fontSize: '1.85rem', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Upload style={{ color: 'var(--accent-purple)' }} />
              Share Academic Resource
            </h1>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Upload and publish study materials, lecture notes, previous-year question papers, and syllabus archives for campus peers.
            </p>
          </div>

          <Badge variant="primary">
            Free Academic Access (0 Credits)
          </Badge>
        </div>
      </div>

      {/* Error & Success Feedback Alerts */}
      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={successMsg} />

      {/* Main Upload Form */}
      <form onSubmit={handleSubmit}>
        <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          {/* Section 1: Resource Overview */}
          <div style={{ marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <FileText size={18} style={{ color: 'var(--accent-purple)' }} />
              1. Resource Details
            </h3>

            {/* Title */}
            <div className="form-group">
              <label className="form-label">
                Resource Title <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                type="text"
                name="title"
                className="form-input"
                placeholder="e.g. CS301 Data Structures & Algorithms - Complete Unit 1-4 Notes"
                value={formData.title}
                onChange={handleChange}
                maxLength={150}
                required
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.3rem', textAlign: 'right' }}>
                {formData.title.length} / 150 characters
              </div>
            </div>

            {/* Subject & Course Code */}
            <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
              <div>
                <label className="form-label">
                  Subject / Course Name <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <BookOpen size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                  <input
                    type="text"
                    name="subject"
                    className="form-input"
                    style={{ paddingLeft: '2.4rem' }}
                    placeholder="e.g. Data Structures and Algorithms"
                    value={formData.subject}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Course Code (Optional)</label>
                <input
                  type="text"
                  name="courseCode"
                  className="form-input"
                  placeholder="e.g. CS301"
                  value={formData.courseCode}
                  onChange={handleChange}
                  maxLength={20}
                />
              </div>
            </div>

            {/* Resource Type */}
            <div className="form-group">
              <label className="form-label">
                Resource Classification <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <select
                name="resourceType"
                className="form-select"
                value={formData.resourceType}
                onChange={handleChange}
                required
              >
                {RESOURCE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Description & Topic Overview (Optional)</label>
              <textarea
                name="description"
                className="form-input"
                style={{ minHeight: '100px', resize: 'vertical' }}
                placeholder="Briefly describe what this material covers (e.g. key topics, solved examples, formula cheatsheet, exam tips)..."
                value={formData.description}
                onChange={handleChange}
                maxLength={2000}
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.3rem', textAlign: 'right' }}>
                {formData.description.length} / 2000 characters
              </div>
            </div>
          </div>

          {/* Section 2: Academic Categorization */}
          <div style={{ marginBottom: '1.75rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <GraduationCap size={18} style={{ color: 'var(--accent-cyan)' }} />
              2. Academic Categorization
            </h3>

            <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
              <div>
                <label className="form-label">
                  Department <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Building2 size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                  <select
                    name="department"
                    className="form-select"
                    style={{ paddingLeft: '2.4rem' }}
                    value={formData.department}
                    onChange={handleChange}
                    required
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">
                  Academic Year <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <select
                  name="year"
                  className="form-select"
                  value={formData.year}
                  onChange={handleChange}
                  required
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label className="form-label">Semester</label>
                <select
                  name="semester"
                  className="form-select"
                  value={formData.semester}
                  onChange={handleChange}
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Unit / Module Coverage</label>
                <select
                  name="unit"
                  className="form-select"
                  value={formData.unit}
                  onChange={handleChange}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: File Link & Metadata */}
          <div style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
              <LinkIcon size={18} style={{ color: 'var(--credits-green)' }} />
              3. Resource Link & File Metadata
            </h3>

            {/* File URL */}
            <div className="form-group">
              <label className="form-label">
                Resource / File URL <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <LinkIcon size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input
                  type="url"
                  name="fileUrl"
                  className="form-input"
                  style={{ paddingLeft: '2.4rem' }}
                  placeholder="https://drive.google.com/... or https://example.com/notes.pdf"
                  value={formData.fileUrl}
                  onChange={handleChange}
                  required
                />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.35rem' }}>
                Provide a shareable Google Drive, OneDrive, Cloudinary, or direct PDF/DOCX link.
              </div>
            </div>

            {/* File Type & File Size */}
            <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
              <div>
                <label className="form-label">File Type</label>
                <select
                  name="fileType"
                  className="form-select"
                  value={formData.fileType}
                  onChange={handleChange}
                >
                  {FILE_TYPES.map((ft) => (
                    <option key={ft} value={ft}>
                      {ft}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">File Size (Optional)</label>
                <input
                  type="text"
                  name="fileSize"
                  className="form-input"
                  placeholder="e.g. 4.8 MB"
                  value={formData.fileSize}
                  onChange={handleChange}
                  maxLength={30}
                />
              </div>
            </div>

            {/* Tags */}
            <div className="form-group">
              <label className="form-label">Subject & Topic Tags (Optional)</label>
              <div style={{ position: 'relative' }}>
                <Tag size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input
                  type="text"
                  name="tags"
                  className="form-input"
                  style={{ paddingLeft: '2.4rem' }}
                  placeholder="e.g. dsa, trees, algorithms, midsem-2026, exam-prep (comma separated)"
                  value={formData.tags}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '1rem',
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid var(--border-color)'
            }}
          >
            <Link
              to="/notes"
              className="btn btn-secondary"
              style={{ padding: '0.75rem 1.5rem' }}
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--primary) 100%)',
                boxShadow: '0 4px 14px rgba(168, 85, 247, 0.35)',
                padding: '0.75rem 1.75rem'
              }}
            >
              {submitting ? (
                <span>Publishing Resource...</span>
              ) : (
                <>
                  <Upload size={18} />
                  <span>Publish to Library</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default UploadNotePage;
