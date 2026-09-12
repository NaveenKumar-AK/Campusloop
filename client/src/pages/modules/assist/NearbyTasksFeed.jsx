import React, { useState, useEffect } from 'react';
import API from '../../../services/api';
import {
  Compass,
  MapPin,
  Coins,
  ArrowRight,
  Sparkles,
  Coffee,
  BookOpen,
  Printer,
  Package,
  Store,
  HelpCircle,
  Filter,
  CheckCircle2,
  Clock,
  User,
  Sliders
} from 'lucide-react';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Alert from '../../../components/common/Alert';

const CATEGORIES = [
  'All',
  'Canteen',
  'Food',
  'Stationery',
  'Print/Xerox',
  'Parcel Pickup',
  'Campus Store',
  'Other'
];

const NearbyTasksFeed = ({ onAcceptTask, activeTaskId, refreshTrigger }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Filters & Proximity state
  const [radius, setRadius] = useState(3000); // 3 km default
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('distance');
  const [acceptingId, setAcceptingId] = useState(null);

  // Default campus center coordinates (North Canteen)
  const [userLocation, setUserLocation] = useState({
    latitude: 12.9716,
    longitude: 77.5946
  });

  const fetchNearbyTasks = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      const res = await API.get('/assist/nearby', {
        params: {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          radius,
          category: category !== 'All' ? category : undefined,
          sortBy
        }
      });
      if (res.data.success) {
        setTasks(res.data.tasks);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch nearby errands');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNearbyTasks(false);
  }, [radius, category, sortBy]);

  useEffect(() => {
    if (refreshTrigger > 0) {
      fetchNearbyTasks(true);
    }
  }, [refreshTrigger]);

  const handleAccept = async (task) => {
    if (!window.confirm(`Accept errand "${task.title}" for a locked reward of ₹${task.currentIncentive} (+15 CC upon completion)?`)) {
      return;
    }

    setAcceptingId(task._id);
    setError(null);
    try {
      const res = await API.post(`/assist/task/${task._id}/accept`);
      setAcceptingId(null);
      if (res.data.success) {
        setSuccessMsg(`Errand accepted! You are now the helper for "${task.title}". The incentive of ₹${task.currentIncentive} is locked.`);
        fetchNearbyTasks();
        if (onAcceptTask) {
          onAcceptTask(res.data.task);
        }
      }
    } catch (err) {
      setAcceptingId(null);
      setError(err.response?.data?.message || 'Could not accept task. It may have already been claimed.');
      fetchNearbyTasks();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Search & Filter Bar */}
      <div className="glass-card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Compass size={22} style={{ color: 'var(--accent-cyan)' }} />
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>Nearby Errand Radar</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Students within your radius who need quick campus assistance. Earn cash + Contribution Credits!
              </p>
            </div>
          </div>

          {/* Sort & Refresh */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <select
              className="form-select"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', width: 'auto' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="distance">📍 Closest Distance</option>
              <option value="incentive">💰 Highest Incentive</option>
              <option value="newest">⏱️ Newest First</option>
            </select>

            <button className="btn btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }} onClick={fetchNearbyTasks}>
              Refresh
            </button>
          </div>
        </div>

        {/* Proximity Radius Slider & Category Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.25rem', alignItems: 'center' }}>
          {/* Radius Control */}
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.4rem' }}>
              <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Sliders size={14} /> Search Radius:
              </span>
              <strong style={{ color: 'var(--accent-cyan)' }}>
                {radius >= 1000 ? `${(radius / 1000).toFixed(1)} km` : `${radius} m`}
              </strong>
            </div>
            <input
              type="range"
              min="200"
              max="5000"
              step="200"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-cyan)', cursor: 'pointer' }}
            />
          </div>

          {/* Category Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                style={{
                  padding: '0.4rem 0.8rem',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: category === cat ? 'var(--primary)' : 'var(--border-color)',
                  background: category === cat ? 'var(--primary-glow)' : 'rgba(255,255,255,0.03)',
                  color: category === cat ? 'var(--text-main)' : 'var(--text-muted)',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'var(--transition-fast)'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {successMsg && <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />}
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {/* Feed List */}
      {loading ? (
        <LoadingSpinner text="Scanning nearby campus errands..." />
      ) : tasks.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <Compass size={48} style={{ color: 'var(--text-dim)', marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No open errands nearby</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '480px', margin: '0 auto 1.5rem' }}>
            There are currently no open peer assistance requests within your selected radius ({radius >= 1000 ? `${(radius/1000).toFixed(1)} km` : `${radius} m`}).
          </p>
          <button className="btn btn-secondary" onClick={() => { setRadius(5000); setCategory('All'); }}>
            Expand Radius to Max (5 km)
          </button>
        </div>
      ) : (
        <div className="ca-task-grid">
          {tasks.map((task) => {
            const isAccepting = acceptingId === task._id;
            return (
              <div key={task._id} className="ca-task-card">
                <div>
                  {/* Category & Distance Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                      {task.category}
                    </span>

                    <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <MapPin size={13} /> {task.formattedDistance || 'Nearby'}
                    </span>
                  </div>

                  {/* Title & Item */}
                  <h4 style={{ fontSize: '1.15rem', marginBottom: '0.35rem', lineHeight: '1.3' }}>
                    {task.title}
                  </h4>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
                    Item: <strong style={{ color: 'var(--text-main)' }}>{task.itemName}</strong>
                  </div>

                  {/* Pickup & Delivery Locations */}
                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '0.75rem', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                      <span style={{ color: 'var(--accent-cyan)', fontWeight: '700', minWidth: '48px' }}>Pickup:</span>
                      <span style={{ color: 'var(--text-main)' }}>{task.pickupLocation?.name} {task.pickupLocation?.landmark && `(${task.pickupLocation.landmark})`}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                      <span style={{ color: 'var(--accent-purple)', fontWeight: '700', minWidth: '48px' }}>Drop:</span>
                      <span style={{ color: 'var(--text-main)' }}>{task.deliveryLocation?.name} {task.deliveryLocation?.roomNumber && `[${task.deliveryLocation.roomNumber}]`}</span>
                    </div>
                  </div>

                  {/* Requester Profile Info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                    <User size={13} />
                    <span>Requested by <strong>{task.requester?.name}</strong> ({task.requester?.department?.split(' ')[0] || 'Peer'})</span>
                  </div>
                </div>

                {/* Pricing & Accept Footer */}
                <div>
                  <div className="ca-price-box" style={{ marginBottom: '0.85rem' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Estimated Cost</div>
                      <div style={{ fontSize: '1rem', fontWeight: '700' }}>₹{task.itemCost}</div>
                    </div>

                    <div className="ca-incentive-badge">
                      <Sparkles size={16} />
                      <span>Earn ₹{task.currentIncentive}</span>
                    </div>
                  </div>

                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => handleAccept(task)}
                    disabled={isAccepting}
                  >
                    {isAccepting ? 'Locking Errand...' : 'Accept Errand & Lock Reward'}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NearbyTasksFeed;
