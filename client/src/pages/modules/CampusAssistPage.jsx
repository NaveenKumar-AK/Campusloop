import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import {
  ShoppingBag,
  Compass,
  PlusCircle,
  Truck,
  CreditCard,
  Coins,
  Bell,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';

// Custom CSS for Campus Assist
import './campusAssist.css';

// Subcomponents
import CreateRequestModal from './assist/CreateRequestModal';
import NearbyTasksFeed from './assist/NearbyTasksFeed';
import ActiveTaskBanner from './assist/ActiveTaskBanner';
import MyRequestsView from './assist/MyRequestsView';
import MyAssistanceView from './assist/MyAssistanceView';
import PaymentModal from './assist/PaymentModal';
import ReceiptModal from './assist/ReceiptModal';
import RatingModal from './assist/RatingModal';
import IncreaseIncentiveModal from './assist/IncreaseIncentiveModal';
import CancelDisputeModal from './assist/CancelDisputeModal';
import TransactionHistoryView from './assist/TransactionHistoryView';
import CreditsActivityView from './assist/CreditsActivityView';
import NotificationDrawer from './assist/NotificationDrawer';

const CampusAssistPage = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('nearby');
  const [refreshKey, setRefreshKey] = useState(0);
  const [requestsFilter, setRequestsFilter] = useState('ALL');

  // Active Task for prominent hero stepper
  const [activeTask, setActiveTask] = useState(null);
  const [loadingActiveTask, setLoadingActiveTask] = useState(false);

  // Notifications state
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Global Alert Message
  const [bannerAlert, setBannerAlert] = useState(null);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [paymentModalData, setPaymentModalData] = useState({ isOpen: false, task: null });
  const [receiptModalData, setReceiptModalData] = useState({ isOpen: false, mode: 'view', task: null });
  const [ratingModalData, setRatingModalData] = useState({ isOpen: false, task: null });
  const [incentiveModalData, setIncentiveModalData] = useState({ isOpen: false, task: null });
  const [cancelModalData, setCancelModalData] = useState({ isOpen: false, type: 'cancel', task: null });

  // Trigger refresh across components
  const triggerRefresh = () => {
    setRefreshKey((prev) => prev + 1);
    refreshUser();
    fetchActiveTask();
    fetchUnreadNotifications();
  };

  // Find most relevant active task (in progress, payment pending, delivered, etc.)
  const fetchActiveTask = async () => {
    try {
      // Check my requests
      const [reqRes, assistRes] = await Promise.all([
        API.get('/assist/my-requests'),
        API.get('/assist/my-assistance')
      ]);

      const ongoingStatuses = ['ACCEPTED', 'PAYMENT_PENDING', 'PAYMENT_CONFIRMED', 'IN_PROGRESS', 'PURCHASED', 'DELIVERED'];
      
      let found = null;
      if (assistRes.data.success && assistRes.data.tasks.length > 0) {
        found = assistRes.data.tasks.find((t) => ongoingStatuses.includes(t.status));
      }
      if (!found && reqRes.data.success && reqRes.data.requests.length > 0) {
        found = reqRes.data.requests.find((t) => ongoingStatuses.includes(t.status));
      }

      setActiveTask(found || null);
    } catch (err) {
      console.error('Error fetching active task:', err);
    }
  };

  const fetchUnreadNotifications = async () => {
    try {
      const res = await API.get('/assist/notifications');
      if (res.data.success) {
        setUnreadNotifs(res.data.unreadCount);
      }
    } catch (err) {
      console.error('Error fetching notification count:', err);
    }
  };

  // Live polling for cross-user updates (requester <-> helper sync)
  useEffect(() => {
    fetchActiveTask();
    fetchUnreadNotifications();

    const interval = setInterval(() => {
      fetchActiveTask();
      fetchUnreadNotifications();
      setRefreshKey((prev) => prev + 1);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchActiveTask();
    fetchUnreadNotifications();
  }, [refreshKey]);

  const getUserId = (val) => {
    if (!val) return '';
    if (typeof val === 'object') return String(val._id || val.id || '');
    return String(val);
  };

  // Modal Handlers
  const handleOpenPay = (task) => {
    const loggedInId = getUserId(user);
    const reqId = getUserId(task?.requester);
    if (loggedInId && reqId && loggedInId !== reqId) {
      setBannerAlert({ type: 'error', message: 'Only the task requester can authorize payment for this task.' });
      return;
    }
    setPaymentModalData({ isOpen: true, task });
  };
  const handleOpenIncreaseIncentive = (task) => setIncentiveModalData({ isOpen: true, task });
  const handleOpenReceipt = (task, mode = 'view') => setReceiptModalData({ isOpen: true, mode, task });
  const handleOpenRate = (task) => setRatingModalData({ isOpen: true, task });
  const handleOpenCancelDispute = (task, type = 'cancel') => setCancelModalData({ isOpen: true, type, task });

  // Helper updates progress (e.g. IN_PROGRESS, PURCHASED, DELIVERED)
  const handleUpdateProgress = async (task, newStatus) => {
    if (newStatus === 'PURCHASED') {
      handleOpenReceipt(task, 'upload');
      return;
    }

    try {
      const res = await API.patch(`/assist/task/${task._id}/progress`, { status: newStatus });
      if (res.data.success) {
        setBannerAlert({ type: 'success', message: `Errand marked as ${newStatus}!` });
        triggerRefresh();
      }
    } catch (err) {
      setBannerAlert({ type: 'error', message: err.response?.data?.message || 'Failed to update progress' });
    }
  };

  // Requester confirms delivery & releases escrow
  const handleConfirmDelivery = async (task) => {
    if (!window.confirm(`Confirm delivery for "${task.title}"? This will release the escrow payout of ₹${task.itemCost + task.currentIncentive} to helper and award 15 Contribution Credits.`)) {
      return;
    }

    try {
      const res = await API.post(`/assist/task/${task._id}/confirm-completion`);
      if (res.data.success) {
        setBannerAlert({ type: 'success', message: 'Delivery confirmed! Payout released to helper.' });
        triggerRefresh();
        // Automatically open rating popup
        handleOpenRate(res.data.task);
      }
    } catch (err) {
      setBannerAlert({ type: 'error', message: err.response?.data?.message || 'Failed to confirm completion' });
    }
  };

  return (
    <div className="page-wrapper ca-container">
      {/* Top Navigation Back */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link
          to="/dashboard"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
          }}
        >
          <ArrowLeft size={16} /> Back to Unified Dashboard
        </Link>

        <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
          Module 1 • Developer 1 Workspace
        </span>
      </div>

      {/* Main Header Card */}
      <div className="glass-card ca-header-card">
        <div className="ca-header-glow" />

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-primary">Peer Assistance</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>• Escrow Secured</span>
            </div>

            <h1 style={{ fontSize: '2.15rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <ShoppingBag style={{ color: 'var(--primary)' }} />
              Campus Assist
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem', maxWidth: '620px' }}>
              Request food, canteen orders, printouts, parcel pickups, and stationery from peers on campus. Earn rewards and Contribution Credits!
            </p>

            {/* Quick stats pills */}
            <div className="ca-stats-row">
              <div className="ca-stat-pill">
                <Coins size={18} style={{ color: 'var(--credits-green)' }} />
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Contribution Credits</div>
                  <strong>{user?.contributionCredits ?? 100} CC</strong>
                </div>
              </div>

              <div className="ca-stat-pill">
                <ShieldCheck size={18} style={{ color: 'var(--accent-cyan)' }} />
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Payment Escrow</div>
                  <strong style={{ color: 'var(--accent-cyan)' }}>Active (Sandbox)</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Action Header Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem', position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {/* Notification Bell */}
              <div style={{ position: 'relative' }}>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '0.65rem', position: 'relative' }}
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  title="Errand Alerts"
                >
                  <Bell size={18} />
                  {unreadNotifs > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: 'var(--danger)',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {unreadNotifs}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown Drawer */}
                <NotificationDrawer
                  isOpen={isNotifOpen}
                  onClose={() => { setIsNotifOpen(false); fetchUnreadNotifications(); }}
                  onSelectTask={() => { setIsNotifOpen(false); triggerRefresh(); }}
                />
              </div>

              {/* Create Errand Button */}
              <button
                className="btn btn-primary"
                onClick={() => setIsCreateOpen(true)}
                style={{ padding: '0.75rem 1.25rem', boxShadow: '0 4px 20px var(--primary-glow)' }}
              >
                <PlusCircle size={18} />
                Request Help
              </button>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
              10 CC to post • +15 CC for helpers
            </div>
          </div>
        </div>
      </div>

      {bannerAlert && (
        <Alert
          type={bannerAlert.type}
          message={bannerAlert.message}
          onClose={() => setBannerAlert(null)}
        />
      )}

      {/* Prominent Active Live Task Stepper Banner (If ongoing errand exists) */}
      {activeTask && (
        <ActiveTaskBanner
          task={activeTask}
          currentUserId={user?.id || user?._id}
          onPay={handleOpenPay}
          onIncreaseIncentive={handleOpenIncreaseIncentive}
          onUpdateProgress={handleUpdateProgress}
          onConfirmDelivery={handleConfirmDelivery}
          onRate={handleOpenRate}
          onCancelDispute={handleOpenCancelDispute}
          onViewReceipt={(task) => handleOpenReceipt(task, 'view')}
        />
      )}

      {/* Main Navigation Tabs */}
      <div className="ca-nav-tabs">
        <button
          className={`ca-nav-tab ${activeTab === 'nearby' ? 'active' : ''}`}
          onClick={() => setActiveTab('nearby')}
        >
          <Compass size={17} />
          <span>Nearby Errands</span>
        </button>

        <button
          className={`ca-nav-tab ${activeTab === 'my-requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-requests')}
        >
          <ShoppingBag size={17} />
          <span>My Requests</span>
        </button>

        <button
          className={`ca-nav-tab ${activeTab === 'my-assistance' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-assistance')}
        >
          <Truck size={17} />
          <span>My Assistance</span>
        </button>

        <button
          className={`ca-nav-tab ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          <CreditCard size={17} />
          <span>Transactions</span>
        </button>

        <button
          className={`ca-nav-tab ${activeTab === 'credits' ? 'active' : ''}`}
          onClick={() => setActiveTab('credits')}
        >
          <Coins size={17} />
          <span>Credits & Activity</span>
        </button>
      </div>

      {/* Tab Views */}
      <div>
        {activeTab === 'nearby' && (
          <NearbyTasksFeed
            onAcceptTask={() => {
              triggerRefresh();
              setActiveTab('my-assistance');
            }}
            activeTaskId={activeTask?._id}
            refreshTrigger={refreshKey}
          />
        )}

        {activeTab === 'my-requests' && (
          <MyRequestsView
            onOpenCreate={() => setIsCreateOpen(true)}
            onPay={handleOpenPay}
            onIncreaseIncentive={handleOpenIncreaseIncentive}
            onConfirmDelivery={handleConfirmDelivery}
            onRate={handleOpenRate}
            onCancelDispute={handleOpenCancelDispute}
            onViewReceipt={(task) => handleOpenReceipt(task, 'view')}
            refreshTrigger={refreshKey}
            currentFilter={requestsFilter}
            onFilterChange={setRequestsFilter}
          />
        )}

        {activeTab === 'my-assistance' && (
          <MyAssistanceView
            onUpdateProgress={handleUpdateProgress}
            onCancelDispute={handleOpenCancelDispute}
            onViewReceipt={(task) => handleOpenReceipt(task, 'view')}
            refreshTrigger={refreshKey}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionHistoryView
            currentUserId={user?.id || user?._id}
            refreshTrigger={refreshKey}
          />
        )}

        {activeTab === 'credits' && (
          <CreditsActivityView
            userCredits={user?.contributionCredits ?? 100}
            refreshTrigger={refreshKey}
          />
        )}
      </div>

      {/* Modals */}
      <CreateRequestModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={(newTask, newCredits) => {
          setBannerAlert({ type: 'success', message: `Errand request "${newTask.title}" created successfully! 10 CC deducted.` });
          setRequestsFilter('ALL');
          triggerRefresh();
          setActiveTab('my-requests');
        }}
        userCredits={user?.contributionCredits ?? 100}
      />

      <PaymentModal
        isOpen={paymentModalData.isOpen}
        task={paymentModalData.task}
        onClose={() => setPaymentModalData({ isOpen: false, task: null })}
        onSuccess={(updatedTask, txn) => {
          setBannerAlert({ type: 'success', message: `Online payment of ₹${txn.totalAmount} secured in Escrow! Errand is now in progress.` });
          setRequestsFilter('IN_PROGRESS');
          triggerRefresh();
          setActiveTab('my-requests');
        }}
      />

      <ReceiptModal
        isOpen={receiptModalData.isOpen}
        mode={receiptModalData.mode}
        task={receiptModalData.task}
        onClose={() => setReceiptModalData({ isOpen: false, mode: 'view', task: null })}
        onSuccess={(updatedTask) => {
          setBannerAlert({ type: 'success', message: 'Purchase proof uploaded successfully! Task marked as PURCHASED.' });
          triggerRefresh();
        }}
      />

      <RatingModal
        isOpen={ratingModalData.isOpen}
        task={ratingModalData.task}
        onClose={() => setRatingModalData({ isOpen: false, task: null })}
        onSuccess={() => {
          setBannerAlert({ type: 'success', message: 'Rating submitted! Thank you for rating your peer helper.' });
          triggerRefresh();
        }}
      />

      <IncreaseIncentiveModal
        isOpen={incentiveModalData.isOpen}
        task={incentiveModalData.task}
        onClose={() => setIncentiveModalData({ isOpen: false, task: null })}
        onSuccess={(updatedTask) => {
          setBannerAlert({ type: 'success', message: `Helper incentive increased to ₹${updatedTask.currentIncentive}!` });
          triggerRefresh();
        }}
      />

      <CancelDisputeModal
        isOpen={cancelModalData.isOpen}
        type={cancelModalData.type}
        task={cancelModalData.task}
        onClose={() => setCancelModalData({ isOpen: false, type: 'cancel', task: null })}
        onSuccess={(updatedTask) => {
          setBannerAlert({ type: 'success', message: 'Action processed successfully.' });
          triggerRefresh();
        }}
      />
    </div>
  );
};

export default CampusAssistPage;
