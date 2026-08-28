import React, { useState, useEffect } from 'react';
import API from '../../../services/api';
import { Coins, Plus, Minus, Info, CheckCircle2, ShieldCheck, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import LoadingSpinner from '../../../components/common/LoadingSpinner';

const CreditsActivityView = ({ userCredits, refreshTrigger }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCreditLogs = async () => {
    setLoading(true);
    try {
      const res = await API.get('/assist/credits/logs');
      if (res.data.success) {
        setLogs(res.data.logs);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching credit logs:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCreditLogs();
  }, [refreshTrigger]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Overview Cards */}
      <div className="grid-2">
        {/* Balance Card */}
        <div className="glass-card" style={{ border: '1px solid rgba(16, 185, 129, 0.35)', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(15, 23, 42, 0.9) 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: 'var(--credits-glow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--credits-green)'
              }}
            >
              <Coins size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
                Your Contribution Credits
              </div>
              <h2 style={{ fontSize: '2rem', color: 'var(--credits-green)', fontFamily: 'var(--font-heading)' }}>
                {userCredits} CC
              </h2>
            </div>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
            Used across the CampusLoop ecosystem. Spend credits to request peer errands, earn credits by helping other students!
          </p>
        </div>

        {/* Rules Card */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '1rem', fontWeight: '700' }}>
            <Info size={18} style={{ color: 'var(--accent-cyan)' }} />
            Campus Assist Credit Economics
          </div>
          <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.84rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ color: 'var(--danger)', fontWeight: '700' }}>-10 CC:</span> Cost to post a new errand request (fully refunded if cancelled before acceptance).
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ color: 'var(--credits-green)', fontWeight: '700' }}>+15 CC:</span> Rewarded to peer helper upon successful errand delivery & completion.
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: '700' }}>Zero Credit Rule:</span> A student with 0 CC can always accept and fulfill errands to earn credits!
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ color: 'var(--warning)', fontWeight: '700' }}>Non-Monetary:</span> Contribution Credits are never converted to ₹ or included in payments.
            </li>
          </ul>
        </div>
      </div>

      {/* Credit Activity Log */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Credit Activity Log</h3>

        {loading ? (
          <LoadingSpinner text="Loading credit activity..." />
        ) : logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No recent credit activity recorded for Campus Assist.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {logs.map((log) => {
              const isPositive = log.amount > 0;
              return (
                <div
                  key={log._id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        background: isPositive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: isPositive ? 'var(--credits-green)' : 'var(--danger)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {isPositive ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: '600', color: 'var(--text-main)' }}>
                        {log.reason}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        {new Date(log.createdAt).toLocaleString()} • Module: {log.module}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: '1rem',
                        fontWeight: '800',
                        color: isPositive ? 'var(--credits-green)' : 'var(--danger)',
                        fontFamily: 'var(--font-heading)'
                      }}
                    >
                      {isPositive ? `+${log.amount}` : log.amount} CC
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Bal: {log.balanceAfter} CC
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CreditsActivityView;
