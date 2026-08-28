import React, { useState } from 'react';
import API from '../../../services/api';
import {
  Receipt,
  Upload,
  CheckCircle2,
  X,
  DollarSign,
  FileText,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import Alert from '../../../components/common/Alert';

const ReceiptModal = ({ isOpen, mode = 'view', task, onClose, onSuccess }) => {
  if (!isOpen || !task) return null;

  const [receiptUrl, setReceiptUrl] = useState(
    task.purchaseProof?.receiptUrl || 'https://images.unsplash.com/photo-1554415707-9e4c2941571d?w=500&auto=format&fit=crop&q=60'
  );
  const [actualAmountSpent, setActualAmountSpent] = useState(
    task.purchaseProof?.actualAmountSpent || task.itemCost || 0
  );
  const [referenceNote, setReferenceNote] = useState(
    task.purchaseProof?.referenceNote || 'Purchased item from store with printed bill'
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleUploadProof = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        status: 'PURCHASED',
        receiptUrl,
        actualAmountSpent: Number(actualAmountSpent),
        referenceNote
      };

      const res = await API.patch(`/assist/task/${task._id}/progress`, payload);
      setLoading(false);

      if (res.data.success) {
        onSuccess(res.data.task);
        onClose();
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Failed to submit purchase proof');
    }
  };

  return (
    <div className="ca-modal-backdrop" onClick={onClose}>
      <div className="ca-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
        <div className="ca-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Receipt size={20} style={{ color: 'var(--accent-cyan)' }} />
            <h2 style={{ fontSize: '1.2rem' }}>
              {mode === 'upload' ? 'Upload Purchase Proof' : 'Purchase Receipt Proof'}
            </h2>
          </div>
          <button className="ca-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        {mode === 'upload' ? (
          <form onSubmit={handleUploadProof}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Provide purchase proof for <strong>"{task.itemName}"</strong> so the requester can verify before confirming delivery.
            </p>

            <div className="form-group">
              <label className="form-label">Actual Amount Spent (₹)</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={actualAmountSpent}
                onChange={(e) => setActualAmountSpent(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Receipt Image / Proof URL</label>
              <input
                type="url"
                className="form-input"
                value={receiptUrl}
                onChange={(e) => setReceiptUrl(e.target.value)}
                placeholder="https://..."
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Store Reference / Note</label>
              <input
                type="text"
                className="form-input"
                value={referenceNote}
                onChange={(e) => setReferenceNote(e.target.value)}
                placeholder="e.g. Bill #1042, North Canteen Counter"
                required
              />
            </div>

            {/* Preview image */}
            {receiptUrl && (
              <div style={{ marginBottom: '1.25rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '0.35rem' }}>Receipt Image Preview</div>
                <img
                  src={receiptUrl}
                  alt="Receipt Preview"
                  style={{ maxHeight: '140px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
                <CheckCircle2 size={16} />
                {loading ? 'Submitting...' : 'Confirm Purchase & Proof'}
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="ca-receipt-box" style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Item Purchased:</span>
                <strong style={{ color: 'var(--text-main)' }}>{task.itemName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Amount Spent:</span>
                <strong style={{ color: 'var(--credits-green)' }}>₹{task.purchaseProof?.actualAmountSpent ?? task.itemCost}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Store Reference:</span>
                <span>{task.purchaseProof?.referenceNote || 'Store Bill Verified'}</span>
              </div>
              {task.purchaseProof?.uploadedAt && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  <span>Uploaded on:</span>
                  <span>{new Date(task.purchaseProof.uploadedAt).toLocaleString()}</span>
                </div>
              )}
            </div>

            {task.purchaseProof?.receiptUrl && (
              <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                <img
                  src={task.purchaseProof.receiptUrl}
                  alt="Receipt"
                  style={{ maxHeight: '200px', width: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', objectFit: 'contain' }}
                />
              </div>
            )}

            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={onClose}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReceiptModal;
