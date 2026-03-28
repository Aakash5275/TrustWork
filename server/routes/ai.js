import express from 'express';
import { extractSkillsFromText } from '../utils/skillExtractor.js';
import { generateResumeContent } from '../utils/resumeGenerator.js';

const router = express.Router();

// POST /api/ai/extract-skills
router.post('/extract-skills', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text is required' });
    const skills = await extractSkillsFromText(text);
    res.json({ skills });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/generate-resume
router.post('/generate-resume', async (req, res) => {
  try {
    const { worker, ratings, endorsements } = req.body;
    if (!worker) return res.status(400).json({ error: 'worker is required' });
    const resume = await generateResumeContent({ worker, ratings: ratings || [], endorsements: endorsements || [] });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
