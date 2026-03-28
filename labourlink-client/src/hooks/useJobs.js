import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { getDistanceKm } from '../utils/distance';

/**
 * Real-time open jobs listener.
 * Optionally filters by skill and urgency.
 * Sorts by distance from worker's location.
 */
export function useJobs({ skill = '', urgencyOnly = false, radiusKm = null } = {}) {
  const { userDoc } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let q = query(
      collection(db, 'jobs'),
      where('status', '==', 'open'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        let data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Client-side filter by skill
        if (skill) {
          data = data.filter(job =>
            job.requiredSkill?.toLowerCase().includes(skill.toLowerCase())
          );
        }

        // Filter by urgency
        if (urgencyOnly) {
          data = data.filter(job => job.urgency === 'urgent');
        }

        // Calculate and attach distance
        if (userDoc?.lat && userDoc?.lng) {
          data = data.map(job => ({
            ...job,
            distanceKm: job.lat && job.lng
              ? getDistanceKm(userDoc.lat, userDoc.lng, job.lat, job.lng)
              : null,
          }));

          // Filter by radius if set
          if (radiusKm) {
            data = data.filter(job => job.distanceKm === null || job.distanceKm <= radiusKm);
          }

          // Sort by distance ASC
          data.sort((a, b) => {
            if (a.distanceKm === null) return 1;
            if (b.distanceKm === null) return -1;
            return a.distanceKm - b.distanceKm;
          });
        }

        setJobs(data);
        setLoading(false);
      },
      (err) => {
        console.error('Job feed error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [skill, urgencyOnly, radiusKm, userDoc?.lat, userDoc?.lng]);

  return { jobs, loading, error };
}
