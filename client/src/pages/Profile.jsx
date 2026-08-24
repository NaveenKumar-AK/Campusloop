import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Building2, GraduationCap, Coins, Save, Shield } from 'lucide-react';
import Alert from '../components/common/Alert';
import Badge from '../components/common/Badge';

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    department: user?.department || 'Computer Science & Engineering',
    year: user?.year || '1st Year',
  });

  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setSubmitting(true);

    const res = await updateProfile(formData);
    setSubmitting(false);

    if (res.success) {
      setStatus({ type: 'success', message: 'Profile updated successfully!' });
    } else {
      setStatus({ type: 'error', message: res.message });
    }
  };

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>Student Profile</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Manage your student credentials, department, year, and contribution credits.
        </p>
      </div>

      <div className="grid-2">
        {/* Profile Card / Edit Form */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-purple) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: '700',
                fontSize: '1.5rem',
              }}
            >
              {user?.name?.charAt(0).toUpperCase() || 'S'}
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem' }}>{user?.name}</h2>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{user?.email}</div>
              <div style={{ marginTop: '0.35rem' }}>
                <span className="badge badge-primary">{user?.role?.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <Alert type={status.type} message={status.message} onClose={() => setStatus({ type: '', message: '' })} />

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <div style={{ position: 'relative' }}>
                <Building2 size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <select
                  name="department"
                  className="form-select"
                  style={{ paddingLeft: '2.5rem' }}
                  value={formData.department}
                  onChange={handleChange}
                  required
                >
                  <option value="Computer Science & Engineering">CS & Engineering</option>
                  <option value="Electrical & Electronics Engineering">Electrical & Electronics</option>
                  <option value="Mechanical Engineering">Mechanical Eng</option>
                  <option value="Civil Engineering">Civil Eng</option>
                  <option value="Information Technology">Information Tech</option>
                  <option value="Business & Economics">Business & Econ</option>
                  <option value="Basic Sciences">Basic Sciences</option>
                  <option value="Humanities & Social Sciences">Humanities</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.75rem' }}>
              <label className="form-label">Year of Study</label>
              <div style={{ position: 'relative' }}>
                <GraduationCap size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <select
                  name="year"
                  className="form-select"
                  style={{ paddingLeft: '2.5rem' }}
                  value={formData.year}
                  onChange={handleChange}
                  required
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Faculty/Staff">Faculty / Staff</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
              <Save size={18} />
              {submitting ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Contribution Credit & Foundation System Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card" style={{ border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Coins size={24} style={{ color: 'var(--credits-green)' }} />
              <h3 style={{ fontSize: '1.2rem' }}>Contribution Credits Foundation</h3>
            </div>

            <div
              style={{
                fontSize: '2.25rem',
                fontWeight: '800',
                color: 'var(--credits-green)',
                marginBottom: '0.5rem',
                fontFamily: 'var(--font-heading)',
              }}
            >
              {user?.contributionCredits ?? 100} Credits
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.6' }}>
              Contribution Credits serve as the unified peer incentive mechanism across CampusLoop.
            </p>

            <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: '600', fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                Credit Usage Overview:
              </div>
              <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <li>• <strong>Campus Assist:</strong> Reward peer helpers for delivering printouts, canteen items & errands.</li>
                <li>• <strong>Resource Sharing:</strong> Earn credits by lending books & tools; spend credits to borrow items.</li>
                <li>• <strong>NoteShare:</strong> Free academic access (0 credit cost).</li>
              </ul>
            </div>
          </div>

          <div className="glass-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <Shield size={20} style={{ color: 'var(--primary)' }} />
              <h3 style={{ fontSize: '1.1rem' }}>Security & Token Info</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5' }}>
              Authenticated via JSON Web Tokens (JWT) signed by the Express backend API. Your password is securely salted & hashed using bcrypt.js.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
