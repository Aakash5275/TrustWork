import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getJob, getUser, createRating, recalcWorkerStats, updateJob } from '../firebase/firestore';
import ProofUploader from '../components/ProofUploader';
import LoadingSpinner from '../components/LoadingSpinner';

const TAGS = ['Fast Worker', 'Reliable', 'Skilled', 'Punctual', 'Professional', 'Clean Work', 'Team Player', 'Problem Solver'];

export default function RateWorker() {
  const { jobId } = useParams();
  const { currentUser, userDoc } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [tags, setTags] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [proofUrls, setProofUrls] = useState({ before: '', after: '' });

  useEffect(() => {
    getJob(jobId).then(async j => {
      setJob(j);
      if (j?.assignedWorkerId) {
        const w = await getUser(j.assignedWorkerId);
        setWorker(w);
      }
      setLoading(false);
    });
  }, [jobId]);

  const toggleTag = t => setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { setError('Please select a star rating.'); return; }
    setError(''); setSubmitting(true);
    try {
      await createRating({
        jobId,
        workerId: job.assignedWorkerId,
        contractorId: currentUser.uid,
        contractorName: userDoc.name,
        jobTitle: job.title,
        rating,
        tags,
        feedback,
        proofBeforeURL: proofUrls.before,
        proofAfterURL: proofUrls.after,
      });
      await recalcWorkerStats(job.assignedWorkerId);
      await updateJob(jobId, { status: 'completed', rated: true });
      navigate('/contractor');
    } catch (err) {
      setError(err.message || 'Failed to submit rating.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;
  if (!job) return <div className="page-container page-header text-center text-text-muted">Job not found.</div>;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header max-w-2xl">
        <Link to="/contractor" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="section-title">Rate <span className="gradient-text">{worker?.name || 'Worker'}</span></h1>
          <p className="section-subtitle">Job: {job.title}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="bg-danger/10 border border-danger/30 rounded-xl px-4 py-3 text-danger text-sm">{error}</div>}

          {/* Star Rating */}
          <div className="card">
            <h2 className="font-heading font-semibold text-text-primary mb-4">Overall Rating</h2>
            <div className="flex gap-2 justify-center">
              {[1,2,3,4,5].map(star => (
                <button
                  key={star}
                  type="button"
                  id={`star-${star}`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                  className="text-5xl transition-transform hover:scale-110"
                >
                  {star <= (hover || rating) ? '⭐' : '☆'}
                </button>
              ))}
            </div>
            <p className="text-center text-text-muted font-body text-sm mt-3">
              {rating === 0 ? 'Tap a star to rate' :
               rating === 1 ? '😞 Poor' : rating === 2 ? '😐 Below Average' :
               rating === 3 ? '🙂 Average' : rating === 4 ? '😊 Good' : '🤩 Excellent!'}
            </p>
          </div>

          {/* Tags */}
          <div className="card">
            <h2 className="font-heading font-semibold text-text-primary mb-4">Work Quality Tags</h2>
            <div className="flex flex-wrap gap-2">
              {TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  id={`tag-${tag.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => toggleTag(tag)}
                  className={`px-4 py-2 rounded-xl text-sm font-heading font-semibold border-2 transition-all ${
                    tags.includes(tag) ? 'border-accent bg-accent/20 text-accent' : 'border-card-border bg-dark-2 text-text-muted hover:border-accent/40'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Feedback */}
          <div className="card">
            <h2 className="font-heading font-semibold text-text-primary mb-4">Written Feedback</h2>
            <textarea
              id="rating-feedback"
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
              placeholder="Describe the worker's performance, quality of work, punctuality..."
              className="textarea-field min-h-[100px]"
            />
            <p className="text-text-muted text-xs font-body mt-2">💡 Our AI will extract skills from your feedback to update the worker's profile.</p>
          </div>

          {/* Proof Photos */}
          <div className="card">
            <h2 className="font-heading font-semibold text-text-primary mb-4">📸 Work Proof Photos</h2>
            <ProofUploader jobId={jobId} onChange={setProofUrls} />
          </div>

          <button id="submit-rating-btn" type="submit" className="btn-primary w-full text-lg" disabled={submitting}>
            {submitting ? '⏳ Submitting...' : '🏅 Submit Rating'}
          </button>
        </form>
      </div>
    </div>
  );
}
