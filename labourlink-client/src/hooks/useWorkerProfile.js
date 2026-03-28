import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Real-time worker profile listener.
 * Subscribes to users/{workerId} and re-renders on any change.
 */
export function useWorkerProfile(workerId) {
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!workerId) {
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'users', workerId),
      (snap) => {
        if (snap.exists()) {
          setWorker({ id: snap.id, ...snap.data() });
        } else {
          setWorker(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Worker profile error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [workerId]);

  return { worker, loading, error };
}

/**
 * Real-time notifications listener.
 */
export function useNotifications(userId) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userId) return;

    const { collection, query, orderBy, onSnapshot: snap } = require('firebase/firestore');
    const q = query(
      collection(db, `notifications/${userId}/items`),
      orderBy('createdAt', 'desc')
    );

    const unsub = snap(q, (snapshot) => {
      const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setNotifications(items);
      setUnreadCount(items.filter(n => !n.read).length);
    });

    return () => unsub();
  }, [userId]);

  return { notifications, unreadCount };
}
