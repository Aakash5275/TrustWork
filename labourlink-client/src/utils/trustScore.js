/**
 * Trust Score Calculation
 * Score = avgRating/5 * 40 + min(jobsCompleted,20)/20 * 35 + skillCount/10 * 25
 * Result: 0–100
 */
export function calculateTrustScore({ avgRating = 0, jobsCompleted = 0, skills = [] }) {
  const ratingPart = (avgRating / 5) * 40;
  const jobsPart = (Math.min(jobsCompleted, 20) / 20) * 35;
  const skillPart = (Math.min(skills.length, 10) / 10) * 25;
  return Math.round(ratingPart + jobsPart + skillPart);
}

/**
 * Get trust score color based on score value
 */
export function getTrustColor(score) {
  if (score >= 70) return '#10B981'; // green
  if (score >= 40) return '#F59E0B'; // yellow
  return '#EF4444'; // red
}

/**
 * Get trust score label
 */
export function getTrustLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Average';
  if (score >= 20) return 'Needs Work';
  return 'New';
}

/**
 * Badge auto-assignment logic
 * @param {Object} userDoc - Firestore user document
 * @param {Array} allRatings - All ratings for the worker
 * @returns {string[]} - Array of badge names
 */
export function computeBadges(userDoc, allRatings = []) {
  const badges = new Set(userDoc.badges || []);

  // "Verified Worker" — phone verified + 1+ job done
  if (userDoc.phone && userDoc.jobsCompleted >= 1) {
    badges.add('Verified Worker');
  }

  // "Top Rated" — avgRating >= 4.5 AND jobsCompleted >= 3
  if (userDoc.avgRating >= 4.5 && userDoc.jobsCompleted >= 3) {
    badges.add('Top Rated');
  }

  // "Fast Worker" — "Fast" tag in 2+ ratings
  const fastCount = allRatings.filter(r => r.tags?.includes('Fast')).length;
  if (fastCount >= 2) {
    badges.add('Fast Worker');
  }

  // "Mason Expert" — masonry/mason in skills AND jobs >= 3
  const hasMasonry = userDoc.skills?.some(s =>
    s.toLowerCase().includes('mason') || s.toLowerCase().includes('masonry')
  );
  if (hasMasonry && userDoc.jobsCompleted >= 3) {
    badges.add('Mason Expert');
  }

  // "Rising Star" — first 3 jobs all rated >= 4
  if (allRatings.length >= 3) {
    const sorted = [...allRatings].sort((a, b) =>
      a.createdAt?.seconds - b.createdAt?.seconds
    );
    const firstThree = sorted.slice(0, 3);
    if (firstThree.every(r => r.rating >= 4)) {
      badges.add('Rising Star');
    }
  }

  // "100 Club" — 10+ jobs completed
  if (userDoc.jobsCompleted >= 10) {
    badges.add('100 Club');
  }

  return [...badges];
}

/**
 * Badge config for display
 */
export const BADGE_CONFIG = {
  'Verified Worker': { emoji: '✅', color: 'blue', label: 'Verified Worker' },
  'Top Rated': { emoji: '⭐', color: 'gold', label: 'Top Rated' },
  'Fast Worker': { emoji: '⚡', color: 'orange', label: 'Fast Worker' },
  'Mason Expert': { emoji: '🧱', color: 'orange', label: 'Mason Expert' },
  'Rising Star': { emoji: '🌟', color: 'gold', label: 'Rising Star' },
  '100 Club': { emoji: '🏆', color: 'gold', label: '100 Club' },
};

/**
 * Calculate match score between worker and job
 * skill match (40%) + distance (30%) + trust (30%)
 */
export function calculateMatchScore(worker, job, distanceKm) {
  let score = 0;

  // Skill match (40%)
  const workerSkills = (worker.skills || []).map(s => s.toLowerCase());
  const reqSkill = (job.requiredSkill || '').toLowerCase();
  if (workerSkills.includes(reqSkill) || workerSkills.some(s => s.includes(reqSkill) || reqSkill.includes(s))) {
    score += 40;
  }

  // Distance (30%) — closer = better; max at 0km, 0 at 50km+
  if (distanceKm !== null && distanceKm !== undefined) {
    const distScore = Math.max(0, 30 - (distanceKm / 50) * 30);
    score += distScore;
  }

  // Trust score (30%)
  score += (worker.trustScore || 0) / 100 * 30;

  return Math.round(Math.min(100, score));
}

/**
 * Skill → icon/emoji mapping
 */
export const SKILL_ICONS = {
  'Plumbing': '🔧',
  'Electrical': '⚡',
  'Carpentry': '🪚',
  'Masonry': '🧱',
  'Painting': '🎨',
  'Tiling': '🔷',
  'Welding': '🔩',
  'Roofing': '🏠',
  'Excavation': '⛏️',
  'Concrete': '🏗️',
  'Plastering': '🖌️',
  'Interior Design': '🛋️',
  'Landscaping': '🌿',
  'AC & HVAC': '❄️',
  'Flooring': '🟫',
  'Default': '🛠️',
};

export function getSkillIcon(skill) {
  if (!skill) return SKILL_ICONS.Default;
  const match = Object.keys(SKILL_ICONS).find(k =>
    skill.toLowerCase().includes(k.toLowerCase())
  );
  return match ? SKILL_ICONS[match] : SKILL_ICONS.Default;
}

export const SKILL_COLORS = {
  'Plumbing': 'bg-blue-900/40 border-blue-500/40',
  'Electrical': 'bg-yellow-900/40 border-yellow-500/40',
  'Carpentry': 'bg-amber-900/40 border-amber-500/40',
  'Masonry': 'bg-stone-800/40 border-stone-500/40',
  'Painting': 'bg-purple-900/40 border-purple-500/40',
  'Default': 'bg-dark-2 border-card-border',
};
