import {
  doc, getDoc, setDoc, updateDoc, collection,
  query, where, orderBy, limit, getDocs,
  addDoc, serverTimestamp, onSnapshot,
  arrayUnion, arrayRemove, increment,
} from 'firebase/firestore';
import { db } from './config';
import { calculateTrustScore, computeBadges } from '../utils/trustScore';

// ─── USER HELPERS ─────────────────────────────────────────────────────────────

export const getUser = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const createUser = async (uid, data) => {
  await setDoc(doc(db, 'users', uid), {
    uid,
    trustScore: 0,
    jobsCompleted: 0,
    avgRating: 0,
    badges: [],
    skills: [],
    workGallery: [],
    profilePhotoURL: '',
    createdAt: serverTimestamp(),
    ...data,
  });
};

export const updateUser = async (uid, data) => {
  await updateDoc(doc(db, 'users', uid), data);
};

// ─── JOB HELPERS ──────────────────────────────────────────────────────────────

export const createJob = async (data) => {
  const ref = await addDoc(collection(db, 'jobs'), {
    ...data,
    status: 'open',
    applicants: [],
    assignedWorkerId: null,
    createdAt: serverTimestamp(),
  });
  await updateDoc(ref, { jobId: ref.id });
  return ref.id;
};

export const getJob = async (jobId) => {
  const snap = await getDoc(doc(db, 'jobs', jobId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const updateJob = async (jobId, data) => {
  await updateDoc(doc(db, 'jobs', jobId), data);
};

// ─── APPLICATION HELPERS ──────────────────────────────────────────────────────

export const createApplication = async (data) => {
  // Check if already applied
  const q = query(
    collection(db, 'applications'),
    where('workerId', '==', data.workerId),
    where('jobId', '==', data.jobId)
  );
  const existing = await getDocs(q);
  if (!existing.empty) throw new Error('Already applied to this job');

  const ref = await addDoc(collection(db, 'applications'), {
    ...data,
    status: 'pending',
    appliedAt: serverTimestamp(),
  });
  await updateDoc(ref, { applicationId: ref.id });

  // Add workerId to job's applicants array
  await updateDoc(doc(db, 'jobs', data.jobId), {
    applicants: arrayUnion(data.workerId),
  });

  return ref.id;
};

export const updateApplicationStatus = async (applicationId, status) => {
  await updateDoc(doc(db, 'applications', applicationId), { status });
};

export const getWorkerApplications = async (workerId) => {
  const q = query(
    collection(db, 'applications'),
    where('workerId', '==', workerId),
    orderBy('appliedAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getJobApplications = async (jobId) => {
  const q = query(
    collection(db, 'applications'),
    where('jobId', '==', jobId)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ─── RATING HELPERS ───────────────────────────────────────────────────────────

export const createRating = async (data) => {
  const ref = await addDoc(collection(db, 'ratings'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  await updateDoc(ref, { ratingId: ref.id });
  return ref.id;
};

export const getWorkerRatings = async (workerId) => {
  const q = query(
    collection(db, 'ratings'),
    where('workerId', '==', workerId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

/**
 * Recalculate and update a worker's trust score + badges after a new rating.
 */
export const recalcWorkerStats = async (workerId) => {
  const ratings = await getWorkerRatings(workerId);
  const userDoc = await getUser(workerId);
  if (!userDoc) return;

  const jobsCompleted = ratings.length;
  const avgRating = jobsCompleted > 0
    ? ratings.reduce((acc, r) => acc + r.rating, 0) / jobsCompleted
    : 0;

  const trustScore = calculateTrustScore({
    avgRating,
    jobsCompleted,
    skills: userDoc.skills || [],
  });

  const badges = computeBadges({ ...userDoc, avgRating, jobsCompleted }, ratings);

  // Merge AI-extracted skills from ratings
  const aiSkills = [...new Set(ratings.flatMap(r => r.aiExtractedSkills || []))];
  const allSkills = [...new Set([...(userDoc.skills || []), ...aiSkills])];

  await updateDoc(doc(db, 'users', workerId), {
    avgRating: Math.round(avgRating * 10) / 10,
    jobsCompleted,
    trustScore,
    badges,
    skills: allSkills,
  });
};

// ─── ENDORSEMENT HELPERS ──────────────────────────────────────────────────────

export const createEndorsement = async (data) => {
  const ref = await addDoc(collection(db, 'endorsements'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  await updateDoc(ref, { endorsementId: ref.id });
  return ref.id;
};

export const getWorkerEndorsements = async (workerId) => {
  const q = query(
    collection(db, 'endorsements'),
    where('workerId', '==', workerId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ─── NOTIFICATION HELPERS ─────────────────────────────────────────────────────

export const createNotification = async (userId, data) => {
  await addDoc(collection(db, `notifications/${userId}/items`), {
    ...data,
    read: false,
    createdAt: serverTimestamp(),
  });
};

export const markNotificationRead = async (userId, notifId) => {
  await updateDoc(doc(db, `notifications/${userId}/items`, notifId), { read: true });
};

export const markAllNotificationsRead = async (userId, notifIds) => {
  await Promise.all(
    notifIds.map(id =>
      updateDoc(doc(db, `notifications/${userId}/items`, id), { read: true })
    )
  );
};

// ─── CONTRACTOR WORKFORCE ─────────────────────────────────────────────────────

export const getContractorWorkforce = async (contractorId) => {
  // Get all completed jobs by this contractor that have an assigned worker
  const q = query(
    collection(db, 'jobs'),
    where('contractorId', '==', contractorId),
    where('status', '==', 'completed')
  );
  const snap = await getDocs(q);
  const jobs = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  // Group by worker
  const workerMap = {};
  for (const job of jobs) {
    if (!job.assignedWorkerId) continue;
    if (!workerMap[job.assignedWorkerId]) {
      workerMap[job.assignedWorkerId] = { jobs: [], totalPay: 0 };
    }
    workerMap[job.assignedWorkerId].jobs.push(job);
    workerMap[job.assignedWorkerId].totalPay += job.payAmount || 0;
  }

  // Fetch worker profiles
  const results = [];
  for (const [wid, data] of Object.entries(workerMap)) {
    const worker = await getUser(wid);
    if (worker) {
      results.push({
        worker,
        jobs: data.jobs,
        totalPay: data.totalPay,
        lastWorked: data.jobs.sort((a, b) =>
          (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
        )[0]?.createdAt,
      });
    }
  }

  return results.sort((a, b) => b.jobs.length - a.jobs.length);
};
