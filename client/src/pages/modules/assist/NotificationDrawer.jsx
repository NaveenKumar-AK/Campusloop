import React, { useState, useEffect } from 'react';
import API from '../../../services/api';
import { Bell, Check, Sparkles, X, Clock, ShoppingBag, CreditCard, Star } from 'lucide-react';

const NotificationDrawer = ({ isOpen, onClose, onSelectTask }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await API.get('/assist/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
      }
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      await API.patch('/assist/notifications/read', {});
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark notifications read:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="ca-notif-drawer">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700', fontSize: '0.9rem' }}>
          <Bell size={16} style={{ color: 'var(--primary)' }} />
          Campus Assist Alerts ({unreadCount})
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              style={{ background: 'transparent', border: 'none', color: 'var(--accent-cyan)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '600' }}
            >
              Mark all read
            </button>
          )}
          <button className="ca-close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Loading alerts...
        </div>
      ) : notifications.length === 0 ? (
        <div style={{ padding: '1.5rem 1rem', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
          No errand notifications yet.
        </div>
      ) : (
        <div>
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`ca-notif-item ${!notif.isRead ? 'unread' : ''}`}
              onClick={() => {
                if (notif.task && onSelectTask) {
                  onSelectTask(notif.task._id);
                }
              }}
              style={{ cursor: notif.task ? 'pointer' : 'default' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{notif.title}</strong>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                  {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                {notif.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationDrawer;
