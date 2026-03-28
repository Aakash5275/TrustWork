import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { markNotificationRead, markAllNotificationsRead } from '../firebase/firestore';
import LoadingSpinner from '../components/LoadingSpinner';

const TYPE_ICONS = {
  accepted: '✅',
  rejected: '❌',
  rating: '⭐',
  job_match: '💼',
  badge: '🏅',
};

export default function Notifications() {
  const { currentUser } = useAuth();
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, `notifications/${currentUser.uid}/items`),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setNotifs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [currentUser]);

  const unreadIds = notifs.filter(n => !n.read).map(n => n.id);

  const handleMarkRead = async (id) => {
    await markNotificationRead(currentUser.uid, id);
  };

  const handleMarkAll = async () => {
    if (unreadIds.length > 0) await markAllNotificationsRead(currentUser.uid, unreadIds);
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="section-title">🔔 <span className="gradient-text">Notifications</span></h1>
            <p className="section-subtitle">{unreadIds.length} unread</p>
          </div>
          {unreadIds.length > 0 && (
            <button id="mark-all-read" onClick={handleMarkAll} className="btn-ghost py-2 px-4 text-sm">
              ✅ Mark all read
            </button>
          )}
        </div>

        {notifs.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">🔔</div>
            <p className="font-heading font-bold text-xl text-text-primary mb-2">All caught up!</p>
            <p className="text-text-muted font-body">No notifications yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifs.map(n => (
              <div
                key={n.id}
                onClick={() => !n.read && handleMarkRead(n.id)}
                className={`card cursor-pointer transition-all hover:border-accent/40 ${
                  !n.read ? 'border-accent/30 bg-accent/5' : 'border-card-border'
                }`}
              >
                <div className="flex gap-4 items-start">
                  <div className="text-3xl flex-shrink-0">{TYPE_ICONS[n.type] || '🔔'}</div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-body text-sm ${!n.read ? 'text-text-primary font-semibold' : 'text-text-muted'}`}>
                      {n.message}
                    </p>
                    {n.link && (
                      <Link to={n.link} className="text-accent text-xs font-heading hover:underline mt-1 inline-block">
                        View →
                      </Link>
                    )}
                    <p className="text-text-muted text-xs font-body mt-1">
                      {n.createdAt?.toDate?.()?.toLocaleString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) || 'Just now'}
                    </p>
                  </div>
                  {!n.read && <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-2" />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
