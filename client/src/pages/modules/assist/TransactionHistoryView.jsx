import React, { useState, useEffect } from 'react';
import API from '../../../services/api';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  User,
  Calendar,
  Receipt,
  Download
} from 'lucide-react';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Alert from '../../../components/common/Alert';

const TransactionHistoryView = ({ currentUserId, refreshTrigger }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get('/assist/transactions');
      if (res.data.success) {
        setTransactions(res.data.transactions);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch transaction history');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [refreshTrigger]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'HELD_IN_ESCROW':
        return <span className="badge badge-warning">Secured in Escrow</span>;
      case 'RELEASED_TO_HELPER':
        return <span className="badge badge-credits">Payout Released</span>;
      case 'REFUNDED':
        return <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}>Refunded</span>;
      default:
        return <span className="badge badge-primary">{status}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <CreditCard size={22} style={{ color: 'var(--primary)' }} />
          <div>
            <h3 style={{ fontSize: '1.15rem' }}>Campus Assist Transaction History</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Itemized payment logs, escrow authorizations, and helper payouts.
            </p>
          </div>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {loading ? (
        <LoadingSpinner text="Fetching transaction ledger..." />
      ) : transactions.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <CreditCard size={42} style={{ color: 'var(--text-dim)', marginBottom: '0.75rem' }} />
          <h4 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>No transactions recorded</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Transactions are generated when an online payment is made for an accepted assistance errand.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {transactions.map((txn) => {
            const isRequester = txn.requester?._id === currentUserId || txn.requester === currentUserId;
            return (
              <div key={txn._id} className="ca-txn-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)', fontFamily: 'monospace' }}>
                        #{txn.transactionId}
                      </span>
                      {getStatusBadge(txn.paymentStatus)}
                      <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                        {isRequester ? 'You Paid' : 'You Received'}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1.1rem' }}>{txn.task?.title || 'Campus Errand Task'}</h4>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Item: {txn.task?.itemName || 'Item'} • Gateway: {txn.paymentGateway}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.35rem', fontWeight: '800', color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>
                      ₹{txn.totalAmount}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      {new Date(txn.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Amount Breakdown & Parties */}
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.82rem' }}>
                  <div>
                    <div style={{ color: 'var(--text-muted)' }}>Item Cost: <strong>₹{txn.itemCost}</strong></div>
                    <div style={{ color: 'var(--credits-green)' }}>Helper Incentive: <strong>₹{txn.incentive}</strong></div>
                  </div>

                  <div>
                    <div style={{ color: 'var(--text-muted)' }}>
                      Requester: <strong>{txn.requester?.name || 'Student'}</strong> ({txn.requester?.department?.split(' ')[0] || ''})
                    </div>
                    <div style={{ color: 'var(--text-muted)' }}>
                      Helper: <strong>{txn.helper?.name || 'Student'}</strong> ({txn.helper?.department?.split(' ')[0] || ''})
                    </div>
                  </div>

                  {txn.escrowReleasedAt && (
                    <div style={{ color: 'var(--credits-green)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <CheckCircle2 size={14} /> Payout Released on {new Date(txn.escrowReleasedAt).toLocaleDateString()}
                    </div>
                  )}

                  {txn.refundStatus === 'REFUNDED' && (
                    <div style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <RotateCcw size={14} /> Refunded ₹{txn.refundAmount || txn.totalAmount}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TransactionHistoryView;
