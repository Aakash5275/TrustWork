import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getJob, createApplication, getWorkerApplications } from '../firebase/firestore';
import LoadingSpinner from '../components/LoadingSpinner';
import SkillBadge from '../components/SkillBadge';

export default function JobDetail() {
  const { jobId } = useParams();
  const { currentUser, userDoc } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [appStatus, setAppStatus] = useState(null); // null | 'pending' | 'accepted' | 'rejected'
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    getJob(jobId).then(j => { setJob(j); setLoading(false); });
    if (currentUser && userDoc?.role === 'worker') {
      getWorkerApplications(currentUser.uid).then(apps => {
        const found = apps.find(a => a.jobId === jobId);
        if (found) setAppStatus(found.status);
      });
    }
  }, [jobId, currentUser, userDoc?.role, userDoc?.uid]);

  const handleApply = async () => {
    setError(''); setSuccess('');
    setApplying(true);
    try {
      await createApplication({
        jobId,
        workerId: currentUser.uid,
        workerName: userDoc.name,
        workerTrustScore: userDoc.trustScore || 0,
        workerSkills: userDoc.skills || [],
        workerPhotoURL: userDoc.photoURL || '',
        jobTitle: job.title,
        contractorId: job.contractorId,
      });
      setAppStatus('pending');
      setSuccess('Application submitted! The contractor will review your profile.');
    } catch (err) {
      setError(err.message || 'Failed to apply.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;
  if (!job) return <div className="page-container page-header text-center text-text-muted">Job not found.</div>;

  const statusChips = {
    pending: <span className="badge-gray">⏳ Application Pending</span>,
    accepted: <span className="badge-green">✅ You're Hired!</span>,
    rejected: <span className="badge-red">❌ Not Selected</span>,
  };

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header max-w-3xl">
        <Link to="/jobs" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Jobs
        </Link>

        <div className="card mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3 flex-wrap mb-2">
                <h1 className="font-heading font-bold text-2xl md:text-3xl text-text-primary">{job.title}</h1>
                {job.urgent && <span className="urgent-badge">🔥 URGENT</span>}
              </div>
              <div className="flex flex-wrap gap-4 text-text-muted font-body text-sm mt-2">
                <span>📍 {job.location}</span>
                <span>💰 ₹{job.payAmount?.toLocaleString()}/day</span>
                <span>👷 {job.applicants?.length || 0} applicants</span>
                <span>📅 {job.createdAt?.toDate?.()?.toLocaleDateString() || 'Recently'}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-3xl text-accent">₹{job.payAmount?.toLocaleString()}</div>
              <div className="text-text-muted text-xs font-body">/day</div>
            </div>
          </div>

          <div className="divider" />

          <div className="mb-6">
            <h2 className="font-heading font-semibold text-text-primary mb-2">Job Description</h2>
            <p className="text-text-muted font-body leading-relaxed">{job.description || 'No description provided.'}</p>
          </div>

          <div className="mb-6">
            <h2 className="font-heading font-semibold text-text-primary mb-2">Skill Required</h2>
            <SkillBadge skill={job.skillRequired || 'General'} />
          </div>

          {job.minTrustScore > 0 && (
            <div className="mb-6 p-3 bg-trust/10 border border-trust/30 rounded-xl">
              <p className="font-body text-sm text-trust">
                🛡️ Minimum Trust Score Required: <span className="font-mono font-bold">{job.minTrustScore}</span>
              </p>
            </div>
          )}

          {error && <div className="bg-danger/10 border border-danger/30 rounded-xl px-4 py-3 mb-4 text-danger text-sm">{error}</div>}
          {success && <div className="bg-success/10 border border-success/30 rounded-xl px-4 py-3 mb-4 text-success text-sm">{success}</div>}

          {/* Apply / Status */}
          {userDoc?.role === 'worker' && (
            <div className="mt-4">
              {appStatus ? (
                <div className="flex items-center gap-3">
                  {statusChips[appStatus]}
                  {appStatus === 'accepted' && (
                    <a href={`tel:${job.contractorPhone}`} className="btn-primary py-2 px-4 text-sm">📞 Call Contractor</a>
                  )}
                </div>
              ) : (
                <button
                  id="apply-btn"
                  onClick={handleApply}
                  disabled={applying}
                  className="btn-primary w-full md:w-auto px-10"
                >
                  {applying ? '⏳ Applying...' : '✅ Apply for this Job'}
                </button>
              )}
            </div>
          )}

          {userDoc?.role === 'contractor' && userDoc?.uid === job.contractorId && (
            <Link to={`/jobs/${jobId}/applicants`} className="btn-trust w-full md:w-auto px-10 inline-flex">
              👷 View Applicants ({job.applicants?.length || 0})
            </Link>
          )}
        </div>

        {/* Contractor info */}
        <div className="card">
          <h2 className="font-heading font-semibold text-text-primary mb-4">About the Contractor</h2>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-trust/20 border border-trust/40 flex items-center justify-center text-2xl">🏗️</div>
            <div>
              <div className="font-heading font-semibold text-text-primary">{job.contractorName || 'Contractor'}</div>
              <div className="text-text-muted text-sm font-body">{job.location}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
