import React, { useState } from 'react';
import API from '../../../services/api';
import { AlertCircle, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Alert from '../../../components/common/Alert';

const CancelDisputeModal = ({ isOpen, type = 'cancel', task, onClose, onSuccess }) => {
  if (!isOpen || !task) return null;

  const [reason, setReason] = useState(
    type === 'cancel'
      ? 'No longer needed / plan changed'
      : type === 'withdraw'
      ? 'Unexpected conflict / cannot fulfill'
      : 'Item was not delivered as requested or wrong item received'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isDispute = type === 'dispute';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = isDispute
        ? `/assist/task/${task._id}/dispute`
        : `/assist/task/${task._id}/cancel`;

      const res = await API.post(endpoint, { reason });
      setLoading(false);

      if (res.data.success) {
        onSuccess(res.data.task);
        onClose();
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div className="ca-modal-backdrop" onClick={onClose}>
      <div className="ca-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        <div className="ca-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <AlertTriangle size={20} style={{ color: isDispute ? 'var(--warning)' : 'var(--danger)' }} />
            <h2 style={{ fontSize: '1.2rem' }}>
              {isDispute ? 'Raise Task Dispute' : 'Cancel Assistance Task'}
            </h2>
          </div>
          <button className="ca-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
          {isDispute
            ? `State the issue with errand "${task.title}". The escrow transaction will be paused for resolution.`
            : `Are you sure you want to cancel errand "${task.title}"?`}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Reason</label>
            <textarea
              className="form-input"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please provide a clear reason..."
              required
            />
          </div>

          {!isDispute && task.status === 'OPEN' && (
            <div style={{ fontSize: '0.8rem', color: 'var(--credits-green)', marginBottom: '1rem' }}>
              💡 Your 10 Contribution Credits will be immediately refunded to your balance.
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
              Back
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                flex: 2,
                background: isDispute ? 'var(--warning)' : 'var(--danger)',
                color: '#fff'
              }}
              disabled={loading}
            >
              {loading ? 'Processing...' : isDispute ? 'Submit Dispute' : 'Confirm Cancellation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CancelDisputeModal;
