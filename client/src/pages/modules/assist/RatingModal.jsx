import React, { useState } from 'react';
import API from '../../../services/api';
import { Star, X, CheckCircle2 } from 'lucide-react';
import Alert from '../../../components/common/Alert';

const RatingModal = ({ isOpen, task, onClose, onSuccess }) => {
  if (!isOpen || !task) return null;

  const [score, setScore] = useState(5);
  const [feedback, setFeedback] = useState('Great, fast campus delivery! Highly recommended.');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await API.post(`/assist/task/${task._id}/rate`, {
        score,
        feedback
      });
      setLoading(false);

      if (res.data.success) {
        onSuccess(res.data.rating);
        onClose();
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Failed to submit rating');
    }
  };

  return (
    <div className="ca-modal-backdrop" onClick={onClose}>
      <div className="ca-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        <div className="ca-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Star size={20} style={{ color: 'var(--warning)' }} />
            <h2 style={{ fontSize: '1.2rem' }}>Rate Your Helper</h2>
          </div>
          <button className="ca-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit}>
          <div style={{ textAlign: 'center', margin: '1rem 0' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              How was your experience with <strong>{task.helper?.name || 'your peer helper'}</strong>?
            </div>

            {/* 5-Star Interactive Selector */}
            <div className="ca-stars" style={{ justifyContent: 'center', margin: '0.75rem 0' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`ca-star-btn ${score >= star ? 'active' : ''}`}
                  onClick={() => setScore(star)}
                >
                  <Star size={32} fill={score >= star ? 'var(--warning)' : 'none'} />
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--warning)' }}>
              {score === 5 && '⭐⭐⭐⭐⭐ Exceptional Service!'}
              {score === 4 && '⭐⭐⭐⭐ Very Good'}
              {score === 3 && '⭐⭐⭐ Good'}
              {score === 2 && '⭐⭐ Fair'}
              {score === 1 && '⭐ Poor'}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Review Feedback (Optional)</label>
            <textarea
              className="form-input"
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Leave a helpful note for the student helper..."
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
              Skip
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
              <CheckCircle2 size={16} />
              {loading ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RatingModal;
