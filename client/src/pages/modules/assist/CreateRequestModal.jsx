import React, { useState, useEffect } from 'react';
import API from '../../../services/api';
import {
  X,
  PlusCircle,
  MapPin,
  Coins,
  DollarSign,
  Coffee,
  BookOpen,
  Printer,
  Package,
  Store,
  HelpCircle,
  Clock,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import Alert from '../../../components/common/Alert';

const CATEGORIES = [
  { id: 'Canteen', label: 'Canteen', icon: Coffee },
  { id: 'Food', label: 'Food / Snack', icon: Coffee },
  { id: 'Stationery', label: 'Stationery', icon: BookOpen },
  { id: 'Print/Xerox', label: 'Print / Xerox', icon: Printer },
  { id: 'Parcel Pickup', label: 'Parcel Pickup', icon: Package },
  { id: 'Campus Store', label: 'Campus Store', icon: Store },
  { id: 'Other', label: 'Other Errand', icon: HelpCircle },
];

const URGENCIES = ['Standard', 'Urgent', 'Immediate (Within 30 mins)'];

const CreateRequestModal = ({ isOpen, onClose, onSuccess, userCredits }) => {
  const [locations, setLocations] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Canteen',
    itemName: '',
    itemCost: 30,
    initialIncentive: 10,
    maxIncentive: 40,
    instructions: '',
    urgency: 'Standard',
    deadline: '',
    pickupPresetId: 'north_canteen',
    pickupName: 'North Canteen & Food Court',
    pickupLandmark: 'Behind Science Block',
    pickupLat: 12.9716,
    pickupLng: 77.5946,
    deliveryPresetId: 'boys_hostel',
    deliveryName: 'Boys Hostel Complex (Blocks A-D)',
    deliveryLandmark: 'Near Sports Pavilion',
    deliveryRoom: 'Room 304, Block B',
    deliveryLat: 12.9730,
    deliveryLng: 77.5970,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch campus location presets
  useEffect(() => {
    if (isOpen) {
      API.get('/assist/locations')
        .then((res) => {
          if (res.data.success) {
            setLocations(res.data.locations);
          }
        })
        .catch((err) => console.error('Error fetching campus locations:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCategorySelect = (catId) => {
    setFormData({ ...formData, category: catId });
  };

  const handlePickupChange = (presetId) => {
    const loc = locations.find((l) => l.id === presetId);
    if (loc) {
      setFormData({
        ...formData,
        pickupPresetId: presetId,
        pickupName: loc.name,
        pickupLandmark: loc.landmark,
        pickupLat: loc.coordinates.latitude,
        pickupLng: loc.coordinates.longitude,
      });
    }
  };

  const handleDeliveryChange = (presetId) => {
    const loc = locations.find((l) => l.id === presetId);
    if (loc) {
      setFormData({
        ...formData,
        deliveryPresetId: presetId,
        deliveryName: loc.name,
        deliveryLandmark: loc.landmark,
        deliveryLat: loc.coordinates.latitude,
        deliveryLng: loc.coordinates.longitude,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (userCredits < 10) {
      setError('Insufficient Contribution Credits! You need at least 10 CC to create a request. Help a campus peer to earn credits.');
      return;
    }

    if (Number(formData.initialIncentive) > Number(formData.maxIncentive)) {
      setError('Initial incentive cannot exceed the maximum incentive budget!');
      return;
    }

    if (Number(formData.itemCost) < 0 || Number(formData.initialIncentive) < 0) {
      setError('Amounts cannot be negative!');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        title: formData.title,
        category: formData.category,
        itemName: formData.itemName,
        itemCost: Number(formData.itemCost),
        initialIncentive: Number(formData.initialIncentive),
        maxIncentive: Number(formData.maxIncentive),
        instructions: formData.instructions,
        urgency: formData.urgency,
        deadline: formData.deadline ? new Date(formData.deadline) : undefined,
        pickupLocation: {
          name: formData.pickupName,
          landmark: formData.pickupLandmark,
          coordinates: {
            latitude: formData.pickupLat,
            longitude: formData.pickupLng,
          },
        },
        deliveryLocation: {
          name: formData.deliveryName,
          landmark: formData.deliveryLandmark,
          roomNumber: formData.deliveryRoom,
          coordinates: {
            latitude: formData.deliveryLat,
            longitude: formData.deliveryLng,
          },
        },
      };

      const res = await API.post('/assist/requests', payload);
      setLoading(false);

      if (res.data.success) {
        onSuccess(res.data.task, res.data.newCreditBalance);
        onClose();
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Failed to create assistance request');
    }
  };

  const initialTotal = Number(formData.itemCost) + Number(formData.initialIncentive);
  const maxTotal = Number(formData.itemCost) + Number(formData.maxIncentive);

  return (
    <div className="ca-modal-backdrop" onClick={onClose}>
      <div className="ca-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
        <div className="ca-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <PlusCircle size={22} style={{ color: 'var(--primary)' }} />
            <h2 style={{ fontSize: '1.35rem' }}>Create Assistance Request</h2>
          </div>
          <button className="ca-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        {userCredits < 10 && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '0.85rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', display: 'flex', gap: '0.6rem', fontSize: '0.88rem', color: 'var(--danger)' }}>
            <AlertCircle size={18} />
            <div>
              <strong>Low Credit Balance ({userCredits} CC):</strong> Creating a request costs 10 Contribution Credits. You can earn credits by helping other students with open errands!
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Category Picker */}
          <div className="form-group">
            <label className="form-label">Errand Category</label>
            <div className="ca-category-grid">
              {CATEGORIES.map((cat) => {
                const IconComponent = cat.icon;
                const isSelected = formData.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`ca-category-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleCategorySelect(cat.id)}
                  >
                    <IconComponent size={18} style={{ color: isSelected ? 'var(--primary)' : 'var(--text-muted)' }} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title & Item Name */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Task Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Get Canteen Tea & Samosa"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Specific Item(s)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 1 Ginger Tea + 2 Veg Samosas"
                value={formData.itemName}
                onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Locations */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
            {/* Pickup */}
            <div className="ca-location-picker">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent-cyan)' }}>
                <MapPin size={15} /> Pickup Location (Where to go)
              </div>
              <select
                className="form-select"
                value={formData.pickupPresetId}
                onChange={(e) => handlePickupChange(e.target.value)}
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className="form-input"
                style={{ fontSize: '0.82rem', padding: '0.5rem 0.75rem' }}
                placeholder="Landmark (e.g. Counter 2)"
                value={formData.pickupLandmark}
                onChange={(e) => setFormData({ ...formData, pickupLandmark: e.target.value })}
              />
            </div>

            {/* Delivery */}
            <div className="ca-location-picker">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent-purple)' }}>
                <MapPin size={15} /> Delivery Location (Where to deliver)
              </div>
              <select
                className="form-select"
                value={formData.deliveryPresetId}
                onChange={(e) => handleDeliveryChange(e.target.value)}
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className="form-input"
                style={{ fontSize: '0.82rem', padding: '0.5rem 0.75rem' }}
                placeholder="Room / Floor (e.g. Block B, Room 304)"
                value={formData.deliveryRoom}
                onChange={(e) => setFormData({ ...formData, deliveryRoom: e.target.value })}
              />
            </div>
          </div>

          {/* Pricing & Dynamic Incentives */}
          <div style={{ background: 'rgba(0, 0, 0, 0.2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontWeight: '700', fontSize: '0.9rem' }}>
              <Sparkles size={16} style={{ color: 'var(--warning)' }} />
              Pricing & Dynamic Helper Incentive
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>Estimated Item Cost (₹)</label>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={formData.itemCost}
                  onChange={(e) => setFormData({ ...formData, itemCost: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>Initial Incentive (₹)</label>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={formData.initialIncentive}
                  onChange={(e) => setFormData({ ...formData, initialIncentive: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>Max Incentive Budget (₹)</label>
                <input
                  type="number"
                  min={formData.initialIncentive}
                  className="form-input"
                  value={formData.maxIncentive}
                  onChange={(e) => setFormData({ ...formData, maxIncentive: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Total Calculation Preview */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>
                Initial Total: <strong style={{ color: 'var(--text-main)' }}>₹{formData.itemCost}</strong> (item) + <strong style={{ color: 'var(--credits-green)' }}>₹{formData.initialIncentive}</strong> (incentive) = <strong style={{ color: '#fff', fontSize: '1rem' }}>₹{initialTotal}</strong>
              </span>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                Max Allowed: ₹{maxTotal}
              </span>
            </div>
          </div>

          {/* Urgency & Instructions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Urgency</label>
              <select
                className="form-select"
                value={formData.urgency}
                onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
              >
                {URGENCIES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Optional Instructions / Notes</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Less sugar, call on arrival"
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              />
            </div>
          </div>

          {/* Credit notice & submission */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--credits-green)' }}>
              <Coins size={15} />
              <span>Cost: <strong>10 CC</strong> (Refundable on cancel)</span>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading || userCredits < 10}>
                {loading ? 'Posting Request...' : 'Post Errand Request'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRequestModal;
