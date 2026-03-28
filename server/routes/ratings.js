import express from 'express';
import { verifyToken, adminDb } from '../middleware/verifyToken.js';
import { extractSkillsFromText } from '../utils/skillExtractor.js';

const router = express.Router();

// POST /api/ratings — create rating + trigger trust score recalc
router.post('/', verifyToken, async (req, res) => {
  try {
    const { workerId, jobId, rating, tags, feedback, proofBeforeURL, proofAfterURL } = req.body;

    // Extract skills from feedback via AI
    let aiExtractedSkills = [];
    if (feedback) {
      aiExtractedSkills = await extractSkillsFromText(feedback);
    }

    // Save rating
    const ref = await adminDb.collection('ratings').add({
      jobId,
      workerId,
      contractorId: req.user.uid,
      rating,
      tags: tags || [],
      feedback: feedback || '',
      aiExtractedSkills,
      proofBeforeURL: proofBeforeURL || '',
      proofAfterURL: proofAfterURL || '',
      createdAt: new Date(),
    });
    await ref.update({ ratingId: ref.id });

    // Recalculate trust score
    const ratingsSnap = await adminDb.collection('ratings')
      .where('workerId', '==', workerId).get();
    const allRatings = ratingsSnap.docs.map(d => d.data());
    const jobsCompleted = allRatings.length;
    const avgRating = allRatings.reduce((s, r) => s + r.rating, 0) / jobsCompleted;

    const workerSnap = await adminDb.collection('users').doc(workerId).get();
    const worker = workerSnap.data() || {};
    const allSkills = [...new Set([...(worker.skills || []), ...aiExtractedSkills])];

    const trustScore = Math.round(
      (avgRating / 5) * 40 +
      (Math.min(jobsCompleted, 20) / 20) * 35 +
      (Math.min(allSkills.length, 10) / 10) * 25
    );

    await adminDb.collection('users').doc(workerId).update({
      avgRating: Math.round(avgRating * 10) / 10,
      jobsCompleted,
      trustScore,
      skills: allSkills,
    });

    // Mark job complete
    await adminDb.collection('jobs').doc(jobId).update({ status: 'completed', rated: true });

    res.json({ ratingId: ref.id, aiExtractedSkills, trustScore });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
