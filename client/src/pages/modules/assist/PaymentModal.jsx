import React, { useState } from 'react';
import API from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import {
  CreditCard,
  QrCode,
  Smartphone,
  ShieldCheck,
  Lock,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Clock
} from 'lucide-react';
import Alert from '../../../components/common/Alert';

const PaymentModal = ({ isOpen, task, onClose, onSuccess }) => {
  if (!isOpen || !task) return null;

  const { user } = useAuth();

  const getUserId = (val) => {
    if (!val) return '';
    if (typeof val === 'object') return String(val._id || val.id || '');
    return String(val);
  };

  const requesterId = getUserId(task.requester);
  const loggedInUserId = getUserId(user);
  const isRequester = Boolean(loggedInUserId && requesterId && loggedInUserId === requesterId);

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('student@okcampus');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const itemCost = task.itemCost || 0;
  const incentive = task.currentIncentive || 0;
  const totalAmount = itemCost + incentive;

  const handlePay = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        paymentMethod,
        upiId: paymentMethod === 'UPI' ? upiId : undefined,
        cardNumber: paymentMethod === 'CARD' ? cardNumber : undefined,
        clientTotal: totalAmount
      };

      const res = await API.post(`/assist/task/${task._id}/pay`, payload);
      setLoading(false);

      if (res.data.success) {
        onSuccess(res.data.task, res.data.transaction);
        onClose();
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Payment authorization failed');
    }
  };

  return (
    <div className="ca-modal-backdrop" onClick={onClose}>
      <div className="ca-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
        <div className="ca-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'var(--credits-glow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--credits-green)'
              }}
            >
              <CreditCard size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem' }}>CampusLoop Pay Escrow</h2>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Official Test Sandbox Gateway</div>
            </div>
          </div>
          <button className="ca-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        {/* Amount Breakdown Summary */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
            border: '1px solid var(--border-highlight)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem',
            marginBottom: '1.25rem'
          }}
        >
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            Errand: <strong>{task.title}</strong>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.88rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Item Cost ({task.itemName})</span>
              <span style={{ fontWeight: '600' }}>₹{itemCost}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--credits-green)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Sparkles size={14} /> Helper Locked Incentive
              </span>
              <span style={{ fontWeight: '700', color: 'var(--credits-green)' }}>+₹{incentive}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: '700' }}>Total Escrow Deposit</span>
            <span style={{ fontSize: '1.65rem', fontWeight: '800', color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
              ₹{totalAmount}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.65rem', fontSize: '0.78rem', color: 'var(--credits-green)' }}>
            <ShieldCheck size={14} />
            <span>Funds are held securely in Escrow until you confirm delivery.</span>
          </div>
        </div>

        {!isRequester ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
            <div
              style={{
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: 'var(--warning)',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                fontWeight: '600',
                fontSize: '0.95rem'
              }}
            >
              <Clock size={20} />
              Waiting for requester to complete payment
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
              Only the authenticated task requester is authorized to initiate and approve online escrow payments for this errand. Once authorized, the task will automatically move to In Progress.
            </p>
            <button type="button" className="btn btn-secondary" style={{ width: '100%', padding: '0.6rem' }} onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handlePay}>
            {/* Payment Method Selector */}
            <div className="form-group">
              <label className="form-label">Select Payment Method (Sandbox)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <button
                  type="button"
                  className={`ca-category-btn ${paymentMethod === 'UPI' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('UPI')}
                >
                  <Smartphone size={18} />
                  <span>UPI / QR</span>
                </button>

                <button
                  type="button"
                  className={`ca-category-btn ${paymentMethod === 'CARD' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('CARD')}
                >
                  <CreditCard size={18} />
                  <span>Debit / Card</span>
                </button>
              </div>
            </div>

            {paymentMethod === 'UPI' ? (
              <div className="form-group">
                <label className="form-label">Virtual UPI ID (GPay / PhonePe / Paytm)</label>
                <input
                  type="text"
                  className="form-input"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. name@okhdfcbank"
                  required
                />
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.35rem' }}>
                  💡 Test UPI IDs: <code>student@upi</code> (Pass), <code>fail@upi</code> (Simulate failure).
                </div>
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4111 2222 3333 4444"
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">CVV</label>
                    <input
                      type="password"
                      maxLength={4}
                      className="form-input"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading || !isRequester}>
                <Lock size={16} />
                {loading ? 'Securing Funds...' : `Authorize ₹${totalAmount}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
