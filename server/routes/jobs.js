import express from 'express';
import { verifyToken, adminDb } from '../middleware/verifyToken.js';

const router = express.Router();

// GET /api/jobs — list open jobs
router.get('/', async (req, res) => {
  try {
    const snap = await adminDb.collection('jobs')
      .where('status', '==', 'open')
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();
    const jobs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ jobs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/jobs — create job (contractor only)
router.post('/', verifyToken, async (req, res) => {
  try {
    const ref = await adminDb.collection('jobs').add({
      ...req.body,
      contractorId: req.user.uid,
      status: 'open',
      applicants: [],
      assignedWorkerId: null,
      createdAt: new Date(),
    });
    await ref.update({ jobId: ref.id });
    res.json({ jobId: ref.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/jobs/:id — update job status
router.patch('/:id', verifyToken, async (req, res) => {
  try {
    await adminDb.collection('jobs').doc(req.params.id).update(req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
