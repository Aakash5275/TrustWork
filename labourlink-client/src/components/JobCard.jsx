import { Link } from 'react-router-dom';
import { useState } from 'react';
// Inline icons (no lucide-react dependency)
const MapPinIcon = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>;
const ClockIcon = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const ZapIcon = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
import { getSkillIcon } from '../utils/trustScore';
import { formatDistance } from '../utils/distance';
import { createApplication } from '../firebase/firestore';
import { useAuth } from '../context/AuthContext';

export default function JobCard({ job, showApply = true }) {
  const { currentUser, userDoc } = useAuth();
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');

  const icon = getSkillIcon(job.requiredSkill);
  const isAssigned = job.assignedWorkerId === currentUser?.uid;
  const isUrgent = job.urgency === 'urgent';

  const stripColors = {
    'Plumbing': 'from-blue-500 to-blue-700',
    'Electrical': 'from-yellow-500 to-amber-600',
    'Carpentry': 'from-amber-700 to-amber-900',
    'Masonry': 'from-stone-500 to-stone-700',
    'Painting': 'from-purple-500 to-purple-700',
    'Welding': 'from-orange-500 to-red-600',
    'Default': 'from-accent to-orange-600',
  };

  const stripColor = Object.keys(stripColors).find(k =>
    job.requiredSkill?.toLowerCase().includes(k.toLowerCase())
  ) || 'Default';

  const handleApply = async (e) => {
    e.preventDefault();
    if (!currentUser || !userDoc) return;
    setApplying(true);
    setError('');
    try {
      await createApplication({
        workerId: currentUser.uid,
        jobId: job.id,
        contractorId: job.contractorId,
      });
      setApplied(true);
    } catch (err) {
      setError(err.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  return (
    <Link to={`/jobs/${job.id}`} className="block">
      <div className="card-hover overflow-hidden flex gap-0">
        {/* Left colored strip */}
        <div className={`w-1.5 flex-shrink-0 bg-gradient-to-b ${stripColors[stripColor]}`} />

        <div className="flex-1 p-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-dark-2 border border-card-border flex items-center justify-center text-xl flex-shrink-0">
                {icon}
              </div>
              <div>
                <h3 className="font-heading font-bold text-text-primary text-base leading-tight">
                  {job.title}
                </h3>
                <p className="text-text-muted text-xs mt-0.5">{job.contractorName}</p>
              </div>
            </div>
            {isUrgent && (
              <span className="urgent-badge flex-shrink-0">
                <ZapIcon />
                URGENT
              </span>
            )}
          </div>

          {/* Pay */}
          <div className="flex items-center gap-2 mb-3">
            <span className="font-mono font-bold text-accent text-xl">
              ₹{job.payAmount?.toLocaleString()}
            </span>
            <span className="text-text-muted text-xs">
              / {job.payType === 'daily' ? 'day' : 'fixed'}
            </span>
          </div>

          {/* Meta chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="skill-badge text-xs">
              {icon} {job.requiredSkill}
            </span>
            {job.distanceKm !== undefined && job.distanceKm !== null && (
              <span className="inline-flex items-center gap-1 text-xs text-text-muted bg-dark-2 px-2 py-1 rounded-lg border border-card-border">
                <MapPinIcon />
                {formatDistance(job.distanceKm)}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-text-muted bg-dark-2 px-2 py-1 rounded-lg border border-card-border">
              <ClockIcon />
              {job.createdAt?.toDate
                ? new Date(job.createdAt.toDate()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                : 'Recent'}
            </span>
          </div>

          {/* Apply button (optional) */}
          {showApply && userDoc?.role === 'worker' && (
            <div className="mt-4">
              {error && <p className="text-danger text-xs mb-2">{error}</p>}
              {isAssigned ? (
                <span className="badge-green text-xs px-3 py-1 rounded-full">✅ Hired</span>
              ) : applied ? (
                <span className="badge-blue text-xs px-3 py-1 rounded-full">📩 Applied</span>
              ) : (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="btn-primary text-sm px-4 py-2 w-full mt-1"
                >
                  {applying ? 'Applying…' : 'Apply Now'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
