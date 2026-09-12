import React, { useState, useEffect } from 'react';
import API from '../../../services/api';
import {
  Truck,
  Clock,
  ShoppingBag,
  Receipt,
  CheckCircle2,
  AlertCircle,
  MapPin,
  User,
  Coins,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Alert from '../../../components/common/Alert';

const STATUS_FILTERS = ['ALL', 'ACCEPTED', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED'];

const MyAssistanceView = ({
  onUpdateProgress,
  onCancelDispute,
  onViewReceipt,
  refreshTrigger
}) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const fetchAssistanceTasks = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      const res = await API.get('/assist/my-assistance', {
        params: { status: selectedStatus !== 'ALL' ? selectedStatus : undefined }
      });
      if (res.data.success) {
        setTasks(res.data.tasks);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your accepted tasks');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssistanceTasks(false);
  }, [selectedStatus]);

  useEffect(() => {
    if (refreshTrigger > 0) {
      fetchAssistanceTasks(true);
    }
  }, [refreshTrigger]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACCEPTED':
      case 'PAYMENT_PENDING':
        return <span className="badge badge-warning">Awaiting Requester Payment</span>;
      case 'PAYMENT_CONFIRMED':
        return <span className="badge badge-credits">Payment Secured (In Progress)</span>;
      case 'IN_PROGRESS':
        return <span className="badge badge-primary">On Errand (In Progress)</span>;
      case 'PURCHASED':
        return <span className="badge badge-primary" style={{ background: 'rgba(6, 182, 212, 0.2)', color: 'var(--accent-cyan)' }}>Item Purchased</span>;
      case 'DELIVERED':
        return <span className="badge badge-credits">Delivered (Awaiting Confirmation)</span>;
      case 'COMPLETED':
        return <span className="badge badge-credits">Completed (+15 CC Earned)</span>;
      case 'CANCELLED':
        return <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}>Cancelled</span>;
      default:
        return <span className="badge badge-primary">{status}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <Truck size={22} style={{ color: 'var(--credits-green)' }} />
          <div>
            <h3 style={{ fontSize: '1.15rem' }}>My Assistance Workspace</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Errands you've accepted to help peers with. Update progress, attach purchase proof, and collect payouts.
            </p>
          </div>
        </div>

        {/* Status Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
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

      {/* Task Cards */}
      {loading ? (
        <LoadingSpinner text="Loading your errands..." />
      ) : tasks.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <Truck size={42} style={{ color: 'var(--text-dim)', marginBottom: '0.75rem' }} />
          <h4 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>No errands found</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            {selectedStatus === 'ALL'
              ? "You haven't accepted any campus errand requests yet. Check the Nearby Errand Radar to find students needing help!"
              : `No errands found with status "${selectedStatus}".`}
          </p>
        </div>
      ) : (
        <div className="ca-task-grid">
          {tasks.map((task) => {
            const total = task.itemCost + task.currentIncentive;
            return (
              <div key={task._id} className="ca-task-card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    {getStatusBadge(task.status)}
                    <span className="ca-incentive-badge" style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem' }}>
                      +₹{task.currentIncentive} & 15 CC
                    </span>
                  </div>

                  <h4 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>{task.title}</h4>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.65rem' }}>
                    Item: <strong style={{ color: 'var(--text-main)' }}>{task.itemName}</strong>
                  </div>

                  {/* Locations */}
                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.65rem', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <div><span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>Pickup:</span> {task.pickupLocation?.name} {task.pickupLocation?.landmark && `(${task.pickupLocation.landmark})`}</div>
                    <div><span style={{ color: 'var(--accent-purple)', fontWeight: '700' }}>Deliver to:</span> {task.deliveryLocation?.name} {task.deliveryLocation?.roomNumber && `[${task.deliveryLocation.roomNumber}]`}</div>
                  </div>

                  {/* Instructions if any */}
                  {task.instructions && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--accent-amber)', background: 'rgba(245, 158, 11, 0.08)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', marginBottom: '0.65rem' }}>
                      📝 <em>"{task.instructions}"</em>
                    </div>
                  )}

                  {/* Requester Info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                    <User size={13} />
                    <span>Requester: <strong>{task.requester?.name}</strong> ({task.requester?.department?.split(' ')[0] || 'Peer'})</span>
                  </div>
                </div>

                <div>
                  {/* Payout Breakdown */}
                  <div className="ca-price-box" style={{ marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Estimated Purchase Cost</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700' }}>₹{task.itemCost}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--credits-green)' }}>Your Payout</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--credits-green)' }}>
                        ₹{total}
                      </div>
                    </div>
                  </div>

                  {/* Helper Actions */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {(task.status === 'ACCEPTED' || task.status === 'PAYMENT_PENDING') && (
                      <div style={{ color: 'var(--warning)', fontSize: '0.82rem', padding: '0.4rem', textAlign: 'center', width: '100%', background: 'rgba(245, 158, 11, 0.08)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                        <Clock size={14} /> Waiting for requester to complete payment
                      </div>
                    )}

                    {task.status === 'PAYMENT_CONFIRMED' && (
                      <button className="btn btn-primary" style={{ width: '100%', padding: '0.45rem', fontSize: '0.85rem' }} onClick={() => onUpdateProgress(task, 'IN_PROGRESS')}>
                        <ShoppingBag size={15} /> Start Errand
                      </button>
                    )}

                    {task.status === 'IN_PROGRESS' && (
                      <button className="btn btn-primary" style={{ width: '100%', padding: '0.45rem', fontSize: '0.85rem' }} onClick={() => onUpdateProgress(task, 'PURCHASED')}>
                        <Receipt size={15} /> Mark Purchased (Attach Receipt)
                      </button>
                    )}

                    {task.status === 'PURCHASED' && (
                      <button className="btn btn-primary" style={{ width: '100%', padding: '0.45rem', fontSize: '0.85rem', background: 'var(--credits-green)' }} onClick={() => onUpdateProgress(task, 'DELIVERED')}>
                        <Truck size={15} /> Mark Delivered
                      </button>
                    )}

                    {task.status === 'DELIVERED' && (
                      <div style={{ color: 'var(--credits-green)', fontSize: '0.82rem', padding: '0.4rem', textAlign: 'center', width: '100%' }}>
                        ✅ Delivered! Waiting for Requester to confirm payout release.
                      </div>
                    )}

                    {task.purchaseProof?.receiptUrl && (
                      <button className="btn btn-secondary" style={{ width: '100%', padding: '0.35rem', fontSize: '0.78rem' }} onClick={() => onViewReceipt(task)}>
                        View Attached Receipt
                      </button>
                    )}

                    {(task.status === 'ACCEPTED' || task.status === 'PAYMENT_CONFIRMED') && (
                      <button className="btn btn-secondary" style={{ width: '100%', padding: '0.35rem', fontSize: '0.78rem' }} onClick={() => onCancelDispute(task, 'withdraw')}>
                        Withdraw / Cancel
                      </button>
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

export default MyAssistanceView;
