import { useState } from 'react';
// Inline X icon
const XIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
import { createRating, recalcWorkerStats, updateJob } from '../firebase/firestore';
import { useAuth } from '../context/AuthContext';
import ProofUploader from './ProofUploader';
import LoadingSpinner from './LoadingSpinner';
import axios from 'axios';

const TAGS = ['Punctual', 'Skilled', 'Honest', 'Fast', 'Reliable', 'Professional', 'Clean Work'];

export default function RatingModal({ job, worker, onClose, onSuccess }) {
  const { currentUser } = useAuth();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [beforeURL, setBeforeURL] = useState('');
  const [afterURL, setAfterURL] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      setError('Please select a star rating');
      return;
    }
    if (!feedback.trim()) {
      setError('Please write some feedback');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Extract AI skills from feedback
      let aiExtractedSkills = [];
      try {
        const token = await currentUser.getIdToken();
        const res = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/api/ai/extract-skills`,
          { feedbackText: feedback },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        aiExtractedSkills = res.data.skills || [];
      } catch (aiErr) {
        console.warn('AI skill extraction failed:', aiErr.message);
      }

      // Save rating
      await createRating({
        contractorId: currentUser.uid,
        workerId: worker.uid,
        jobId: job.id,
        rating,
        feedbackText: feedback,
        tags: selectedTags,
        aiExtractedSkills,
        proofBeforeURL: beforeURL,
        proofAfterURL: afterURL,
      });

      // Recalculate trust score + badges
      await recalcWorkerStats(worker.uid);

      // Mark job completed
      await updateJob(job.id, { status: 'completed' });

      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-heading font-bold text-xl text-text-primary">Rate Worker</h2>
            <p className="text-text-muted text-sm mt-0.5">{worker?.name} · {job?.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-card-border rounded-lg text-text-muted hover:text-text-primary transition-colors"
          >
            <XIcon />
          </button>
        </div>

        {/* Star Rating */}
        <div className="mb-6">
          <p className="label">Overall Rating</p>
          <div className="flex gap-2 mt-2">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(star)}
                className="transition-transform hover:scale-110 active:scale-95"
              >
                <span className={`text-4xl transition-all hover:scale-110 select-none ${star <= (hover || rating) ? 'filter-none' : 'opacity-30'}`}>
                  ⭐
                </span>
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-2 self-center text-text-muted text-sm font-body">
                {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
              </span>
            )}
          </div>
        </div>

        {/* Tags */}
        <div className="mb-6">
          <p className="label">Quick Tags (select all that apply)</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {TAGS.map(tag => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-lg text-xs font-heading font-semibold border transition-all duration-200 ${
                  selectedTags.includes(tag)
                    ? 'bg-accent/20 border-accent text-accent'
                    : 'bg-dark-2 border-card-border text-text-muted hover:border-accent/40'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Feedback */}
        <div className="mb-6">
          <label className="label">Feedback</label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Describe the worker's performance, work quality, punctuality…"
            rows={4}
            className="textarea-field"
          />
          <p className="text-text-muted text-xs mt-1">
            💡 Detailed feedback helps AI extract skills for the worker's profile
          </p>
        </div>

        {/* Proof Photos */}
        <div className="mb-6">
          <ProofUploader
            beforeURL={beforeURL}
            afterURL={afterURL}
            onBeforeChange={setBeforeURL}
            onAfterChange={setAfterURL}
            jobId={job?.id}
          />
        </div>

        {/* Error */}
        {error && (
          <p className="text-danger text-sm bg-danger/10 border border-danger/30 rounded-lg px-4 py-2 mb-4">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? <LoadingSpinner size="sm" /> : '⭐ Submit Rating'}
        </button>
      </div>
    </div>
  );
}
