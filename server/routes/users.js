import express from 'express';
import { verifyToken, adminDb } from '../middleware/verifyToken.js';

const router = express.Router();

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const snap = await adminDb.collection('users').doc(req.params.id).get();
    if (!snap.exists) return res.status(404).json({ error: 'User not found' });
    res.json({ user: { id: snap.id, ...snap.data() } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/users/:id — update profile
router.patch('/:id', verifyToken, async (req, res) => {
  if (req.user.uid !== req.params.id) return res.status(403).json({ error: 'Forbidden' });
  try {
    await adminDb.collection('users').doc(req.params.id).update(req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
