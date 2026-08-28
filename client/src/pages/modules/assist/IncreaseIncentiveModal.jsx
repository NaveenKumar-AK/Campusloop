import React, { useState } from 'react';
import API from '../../../services/api';
import { Sparkles, X, TrendingUp, DollarSign } from 'lucide-react';
import Alert from '../../../components/common/Alert';

const IncreaseIncentiveModal = ({ isOpen, task, onClose, onSuccess }) => {
  if (!isOpen || !task) return null;

  const current = task.currentIncentive || 10;
  const max = task.maxIncentive || 50;

  const [newIncentive, setNewIncentive] = useState(
    Math.min(current + 10, max)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleQuickAdd = (amount) => {
    const target = current + amount;
    if (target <= max) {
      setNewIncentive(target);
    } else {
      setNewIncentive(max);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newIncentive <= current) {
      setError(`New incentive must be higher than current ₹${current}`);
      return;
    }
    if (newIncentive > max) {
      setError(`Cannot exceed your maximum budget of ₹${max}`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await API.patch(`/assist/task/${task._id}/increase-incentive`, {
        newIncentive: Number(newIncentive)
      });
      setLoading(false);

      if (res.data.success) {
        onSuccess(res.data.task);
        onClose();
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Failed to increase incentive');
    }
  };

  const increaseAmount = newIncentive - current;

  return (
    <div className="ca-modal-backdrop" onClick={onClose}>
      <div className="ca-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        <div className="ca-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Sparkles size={20} style={{ color: 'var(--warning)' }} />
            <h2 style={{ fontSize: '1.2rem' }}>Dynamic Incentive Boost</h2>
          </div>
          <button className="ca-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Increase the reward for <strong>"{task.title}"</strong> to attract nearby students faster.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Quick Increment Buttons */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Quick Boost:</div>
            <div className="ca-quick-btn-group">
              <button
                type="button"
                className="ca-quick-btn"
                onClick={() => handleQuickAdd(10)}
                disabled={current + 10 > max}
              >
                +₹10 Boost
              </button>
              <button
                type="button"
                className="ca-quick-btn"
                onClick={() => handleQuickAdd(20)}
                disabled={current + 20 > max}
              >
                +₹20 Boost
              </button>
              <button
                type="button"
                className="ca-quick-btn"
                onClick={() => setNewIncentive(max)}
                disabled={newIncentive === max}
              >
                Max (₹{max})
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              New Helper Incentive (Current: ₹{current}, Max: ₹{max})
            </label>
            <input
              type="number"
              min={current + 1}
              max={max}
              className="form-input"
              value={newIncentive}
              onChange={(e) => setNewIncentive(Number(e.target.value))}
              required
            />
          </div>

          {/* Breakdown Preview */}
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Incentive Increase:</span>
              <strong style={{ color: 'var(--credits-green)' }}>+₹{increaseAmount > 0 ? increaseAmount : 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>New Total Errand Budget:</span>
              <strong style={{ color: '#fff' }}>₹{task.itemCost + Number(newIncentive)}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading || newIncentive <= current}>
              <TrendingUp size={16} />
              {loading ? 'Updating...' : `Set Incentive to ₹${newIncentive}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IncreaseIncentiveModal;
