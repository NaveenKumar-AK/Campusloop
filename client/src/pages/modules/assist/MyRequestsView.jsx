import React, { useState, useEffect } from 'react';
import API from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import {
  ShoppingBag,
  Clock,
  Sparkles,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  MapPin,
  User,
  Star,
  Receipt,
  PlusCircle,
  RotateCcw
} from 'lucide-react';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Alert from '../../../components/common/Alert';

const STATUS_FILTERS = ['ALL', 'OPEN', 'ACCEPTED', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED', 'CANCELLED'];

const MyRequestsView = ({
  onOpenCreate,
  onPay,
  onIncreaseIncentive,
  onConfirmDelivery,
  onRate,
  onCancelDispute,
  onViewReceipt,
  refreshTrigger,
  currentFilter,
  onFilterChange
}) => {
  const { user } = useAuth();

  const getUserId = (val) => {
    if (!val) return '';
    if (typeof val === 'object') return String(val._id || val.id || '');
    return String(val);
  };

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [internalStatus, setInternalStatus] = useState('ALL');

  const selectedStatus = currentFilter !== undefined ? currentFilter : internalStatus;
  const setSelectedStatus = (newStatus) => {
    if (onFilterChange) onFilterChange(newStatus);
    setInternalStatus(newStatus);
  };

  const fetchRequests = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      const res = await API.get('/assist/my-requests', {
        params: { status: selectedStatus !== 'ALL' ? selectedStatus : undefined }
      });
      if (res.data.success) {
        setRequests(res.data.requests);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your requests');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests(false);
  }, [selectedStatus]);

  useEffect(() => {
    if (refreshTrigger > 0) {
      fetchRequests(true);
    }
  }, [refreshTrigger]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPEN':
        return <span className="badge badge-warning">Awaiting Helper</span>;
      case 'ACCEPTED':
        return <span className="badge badge-primary">Helper Accepted (Pay Escrow)</span>;
      case 'PAYMENT_PENDING':
        return <span className="badge badge-warning">Payment Pending (Pay Escrow)</span>;
      case 'PAYMENT_CONFIRMED':
        return <span className="badge badge-credits">In Progress (Escrow Secured)</span>;
      case 'IN_PROGRESS':
        return <span className="badge badge-primary">Helper on Errand</span>;
      case 'PURCHASED':
        return <span className="badge badge-primary" style={{ background: 'rgba(6, 182, 212, 0.2)', color: 'var(--accent-cyan)' }}>Item Purchased</span>;
      case 'DELIVERED':
        return <span className="badge badge-credits">Delivered (Confirm Receipt)</span>;
      case 'COMPLETED':
        return <span className="badge badge-credits">Completed</span>;
      case 'CANCELLED':
        return <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}>Cancelled</span>;
      case 'DISPUTED':
        return <span className="badge badge-warning">Disputed</span>;
      default:
        return <span className="badge badge-primary">{status}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header & Controls */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem' }}>My Assistance Requests</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Manage requests you've posted, monitor helper progress, and release escrow payouts.
            </p>
          </div>

          <button className="btn btn-primary" onClick={onOpenCreate}>
            <PlusCircle size={16} /> New Errand Request
          </button>
        </div>

        {/* Status Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid',
                borderColor: selectedStatus === st ? 'var(--primary)' : 'var(--border-color)',
                background: selectedStatus === st ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                color: selectedStatus === st ? '#fff' : 'var(--text-muted)',
                fontSize: '0.8rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {/* Request Cards */}
      {loading ? (
        <LoadingSpinner text="Loading your assistance requests..." />
      ) : requests.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <ShoppingBag size={42} style={{ color: 'var(--text-dim)', marginBottom: '0.75rem' }} />
          <h4 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>No requests found</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            {selectedStatus === 'ALL' ? "You haven't requested any errands yet." : `No requests with status "${selectedStatus}".`}
          </p>
          <button className="btn btn-primary" onClick={onOpenCreate}>
            <PlusCircle size={15} /> Create an Errand Request
          </button>
        </div>
      ) : (
        <div className="ca-task-grid">
          {requests.map((req) => {
            const total = req.itemCost + req.currentIncentive;
            return (
              <div key={req._id} className="ca-task-card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    {getStatusBadge(req.status)}
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>{req.title}</h4>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.65rem' }}>
                    Item: <strong style={{ color: 'var(--text-main)' }}>{req.itemName}</strong>
                  </div>

                  {/* Pickup & Drop Details */}
                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.65rem', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <div><span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>Pickup:</span> {req.pickupLocation?.name}</div>
                    <div><span style={{ color: 'var(--accent-purple)', fontWeight: '700' }}>Drop:</span> {req.deliveryLocation?.name} {req.deliveryLocation?.roomNumber && `[${req.deliveryLocation.roomNumber}]`}</div>
                  </div>

                  {/* Helper Details if assigned */}
                  {req.helper ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
                      <User size={13} />
                      <span>Helper: <strong>{req.helper.name}</strong> ({req.helper.department?.split(' ')[0] || 'Peer'})</span>
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                      ⚡ Waiting for a student helper to accept
                    </div>
                  )}
                </div>

                <div>
                  {/* Pricing Breakdown */}
                  <div className="ca-price-box" style={{ marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Item Cost: ₹{req.itemCost}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--credits-green)' }}>Incentive: ₹{req.currentIncentive} (Max: ₹{req.maxIncentive})</div>
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#fff' }}>
                      Total: ₹{total}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {req.status === 'OPEN' && (
                      <>
                        <button className="btn btn-primary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }} onClick={() => onIncreaseIncentive(req)}>
                          <Sparkles size={14} /> +₹10 Incentive
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem' }} onClick={() => onCancelDispute(req, 'cancel')}>
                          Cancel
                        </button>
                      </>
                    )}

                    {(req.status === 'ACCEPTED' || req.status === 'PAYMENT_PENDING') && (
                      (() => {
                        const loggedInUserId = getUserId(user);
                        const reqId = getUserId(req.requester);
                        const isRequester = Boolean(loggedInUserId && reqId ? loggedInUserId === reqId : true);

                        return isRequester ? (
                          <button
                            className="btn btn-primary"
                            style={{
                              width: '100%',
                              padding: '0.55rem',
                              fontSize: '0.9rem',
                              fontWeight: '700',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.5rem',
                              background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-purple) 100%)',
                              boxShadow: '0 4px 14px var(--primary-glow)'
                            }}
                            onClick={() => onPay(req)}
                          >
                            <CreditCard size={16} /> Pay Now (₹{total})
                          </button>
                        ) : (
                          <div style={{ color: 'var(--warning)', fontSize: '0.82rem', padding: '0.4rem', textAlign: 'center', width: '100%', background: 'rgba(245, 158, 11, 0.08)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                            <Clock size={14} /> Waiting for requester to complete payment
                          </div>
                        );
                      })()
                    )}

                    {req.purchaseProof?.receiptUrl && (
                      <button className="btn btn-secondary" style={{ width: '100%', padding: '0.4rem', fontSize: '0.8rem' }} onClick={() => onViewReceipt(req)}>
                        <Receipt size={14} /> View Receipt Proof
                      </button>
                    )}

                    {req.status === 'DELIVERED' && (
                      <button className="btn btn-primary" style={{ width: '100%', padding: '0.45rem', fontSize: '0.85rem', background: 'var(--credits-green)' }} onClick={() => onConfirmDelivery(req)}>
                        <CheckCircle2 size={15} /> Confirm Delivery & Release Payout
                      </button>
                    )}

                    {req.status === 'COMPLETED' && !req.rating?.score && (
                      <button className="btn btn-outline" style={{ width: '100%', padding: '0.4rem', fontSize: '0.8rem' }} onClick={() => onRate(req)}>
                        <Star size={14} /> Rate Helper (1-5 ⭐)
                      </button>
                    )}

                    {req.status === 'COMPLETED' && req.rating?.score && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.3rem', width: '100%', justifyContent: 'center' }}>
                        <Star size={13} fill="var(--warning)" /> Rated {req.rating.score}/5 ⭐
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRequestsView;
