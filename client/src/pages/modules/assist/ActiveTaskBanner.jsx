import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  Activity,
  CheckCircle2,
  Clock,
  CreditCard,
  ShoppingBag,
  Truck,
  Sparkles,
  DollarSign,
  AlertCircle,
  Star,
  Receipt,
  ArrowRight
} from 'lucide-react';
import Badge from '../../../components/common/Badge';

const STEPS = [
  { key: 'OPEN', label: 'Requested', desc: 'Awaiting peer' },
  { key: 'ACCEPTED', label: 'Accepted', desc: 'Incentive locked' },
  { key: 'PAYMENT_CONFIRMED', label: 'Escrow Paid', desc: 'Funds secured' },
  { key: 'IN_PROGRESS', label: 'In Progress', desc: 'Helper on errand' },
  { key: 'PURCHASED', label: 'Purchased', desc: 'Receipt ready' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'At drop point' },
  { key: 'COMPLETED', label: 'Completed', desc: 'Payout released' },
];

const ActiveTaskBanner = ({
  task,
  currentUserId,
  onPay,
  onIncreaseIncentive,
  onUpdateProgress,
  onConfirmDelivery,
  onRate,
  onCancelDispute,
  onViewReceipt
}) => {
  if (!task) return null;

  const { user: authUser } = useAuth();

  const getUserId = (val) => {
    if (!val) return '';
    if (typeof val === 'object') {
      return String(val._id || val.id || '');
    }
    return String(val);
  };

  const reqId = getUserId(task.requester);
  const hlpId = getUserId(task.helper);
  const loggedInId = getUserId(currentUserId || authUser);

  const isRequester = Boolean(loggedInId && reqId && loggedInId === reqId);
  const isHelper = Boolean(loggedInId && hlpId && loggedInId === hlpId);

  // Determine current step index
  const statusIndexMap = {
    OPEN: 0,
    MATCHING: 0,
    ACCEPTED: 1,
    PAYMENT_PENDING: 1,
    PAYMENT_CONFIRMED: 2,
    IN_PROGRESS: 3,
    PURCHASED: 4,
    DELIVERED: 5,
    COMPLETED: 6,
  };

  const currentIndex = statusIndexMap[task.status] ?? 0;
  const isCancelled = task.status === 'CANCELLED';
  const isDisputed = task.status === 'DISPUTED';

  const totalAmount = task.itemCost + task.currentIncentive;

  return (
    <div className="glass-card ca-stepper-card" style={{ marginBottom: '1.5rem' }}>
      {/* Header Info */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-cyan) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 4px 14px var(--primary-glow)',
            }}
          >
            <Activity size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                Active Errand
              </span>
              <span style={{ fontSize: '0.8rem', color: isRequester ? 'var(--accent-purple)' : 'var(--accent-cyan)', fontWeight: '700' }}>
                {isRequester ? '👤 You are Requester' : '🛵 You are Helper'}
              </span>
            </div>
            <h3 style={{ fontSize: '1.25rem' }}>{task.title}</h3>
          </div>
        </div>

        {/* Pricing / Incentive summary */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="ca-price-box" style={{ padding: '0.5rem 1rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Errand Budget:</div>
            <div style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--credits-green)' }}>
              ₹{totalAmount}
            </div>
          </div>
        </div>
      </div>

      {/* Lifecycle Progress Stepper */}
      {!isCancelled && !isDisputed && (
        <div className="ca-stepper">
          <div className="ca-stepper-line">
            <div
              className="ca-stepper-line-fill"
              style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%` }}
            />
          </div>

          {STEPS.map((s, idx) => {
            const isDone = currentIndex > idx || task.status === 'COMPLETED';
            const isActive = currentIndex === idx && task.status !== 'COMPLETED';

            return (
              <div
                key={s.key}
                className={`ca-step-node ${isDone ? 'completed' : ''} ${isActive ? 'active' : ''}`}
              >
                <div className="ca-step-circle">
                  {isDone ? <CheckCircle2 size={18} /> : idx + 1}
                </div>
                <div className="ca-step-label">{s.label}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* If Cancelled or Disputed */}
      {isCancelled && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '1rem', borderRadius: 'var(--radius-md)', margin: '1rem 0', color: 'var(--danger)' }}>
          <strong>Task Cancelled:</strong> {task.cancellationReason || 'Errand was cancelled.'}
        </div>
      )}

      {isDisputed && (
        <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '1rem', borderRadius: 'var(--radius-md)', margin: '1rem 0', color: 'var(--warning)' }}>
          <strong>Task Disputed:</strong> {task.disputeDetails?.reason || 'Under review.'}
        </div>
      )}

      {/* Dynamic Action Buttons Section */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Pickup: <strong style={{ color: 'var(--text-main)' }}>{task.pickupLocation?.name}</strong> ➔ Deliver to: <strong style={{ color: 'var(--text-main)' }}>{task.deliveryLocation?.name}</strong>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          {/* View Receipt Proof button if available */}
          {task.purchaseProof?.receiptUrl && (
            <button className="btn btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }} onClick={() => onViewReceipt(task)}>
              <Receipt size={15} /> View Receipt Proof
            </button>
          )}

          {/* REQUESTER ACTIONS */}
          {isRequester && (
            <>
              {task.status === 'OPEN' && (
                <>
                  <button className="btn btn-primary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }} onClick={() => onIncreaseIncentive(task)}>
                    <Sparkles size={15} /> Increase Incentive (+₹10)
                  </button>
                  <button className="btn btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }} onClick={() => onCancelDispute(task, 'cancel')}>
                    Cancel Request
                  </button>
                </>
              )}

              {(task.status === 'ACCEPTED' || task.status === 'PAYMENT_PENDING') && (
                <button
                  className="btn btn-primary"
                  style={{
                    padding: '0.55rem 1.25rem',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-purple) 100%)',
                    boxShadow: '0 4px 14px var(--primary-glow)'
                  }}
                  onClick={() => onPay(task)}
                >
                  <CreditCard size={16} /> Pay Now (₹{totalAmount})
                </button>
              )}

              {task.status === 'DELIVERED' && (
                <>
                  <button className="btn btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.9rem', background: 'var(--credits-green)' }} onClick={() => onConfirmDelivery(task)}>
                    <CheckCircle2 size={16} /> Confirm Delivery & Release Payout
                  </button>
                  <button className="btn btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }} onClick={() => onCancelDispute(task, 'dispute')}>
                    Raise Dispute
                  </button>
                </>
              )}

              {task.status === 'COMPLETED' && !task.rating?.score && (
                <button className="btn btn-outline" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }} onClick={() => onRate(task)}>
                  <Star size={15} /> Rate Helper (1-5 ⭐)
                </button>
              )}
            </>
          )}

          {/* HELPER ACTIONS */}
          {isHelper && (
            <>
              {(task.status === 'ACCEPTED' || task.status === 'PAYMENT_PENDING') && (
                <div style={{ color: 'var(--warning)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(245, 158, 11, 0.08)', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)' }}>
                  <Clock size={15} /> Waiting for requester to complete payment
                </div>
              )}

              {task.status === 'PAYMENT_CONFIRMED' && (
                <button className="btn btn-primary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }} onClick={() => onUpdateProgress(task, 'IN_PROGRESS')}>
                  <ShoppingBag size={15} /> Start Errand
                </button>
              )}

              {task.status === 'IN_PROGRESS' && (
                <button className="btn btn-primary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }} onClick={() => onUpdateProgress(task, 'PURCHASED')}>
                  <Receipt size={15} /> Mark Purchased (Upload Receipt)
                </button>
              )}

              {task.status === 'PURCHASED' && (
                <button className="btn btn-primary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', background: 'var(--credits-green)' }} onClick={() => onUpdateProgress(task, 'DELIVERED')}>
                  <Truck size={15} /> Mark as Delivered
                </button>
              )}

              {task.status === 'DELIVERED' && (
                <div style={{ color: 'var(--accent-cyan)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Clock size={15} /> Item Delivered! Awaiting Requester confirmation to receive ₹{totalAmount} payout + 15 CC...
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveTaskBanner;
