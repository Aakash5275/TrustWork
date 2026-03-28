import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJob, getJobApplications, getUser, updateApplicationStatus, updateJob } from '../firebase/firestore';
import { getDistanceKm } from '../utils/distance';
import TrustScoreCircle from '../components/TrustScoreCircle';
import BadgeChip from '../components/BadgeChip';
import LoadingSpinner from '../components/LoadingSpinner';

function calcMatch(worker, job) {
  const skillScore = (worker.skills || []).includes(job.skillRequired) ? 40 : 0;
  const trustScore = Math.min((worker.trustScore || 0) / 100 * 30, 30);
  return Math.round(skillScore + trustScore + 30); // distance always 30 if no coords
}

export default function ApplicantsList() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => {
    Promise.all([getJob(jobId), getJobApplications(jobId)]).then(async ([j, apps]) => {
      setJob(j);
      const enriched = await Promise.all(apps.map(async app => {
        const worker = await getUser(app.workerId);
        const match = worker ? calcMatch(worker, j) : 0;
        return { ...app, worker, match };
      }));
      setApplicants(enriched.sort((a, b) => b.match - a.match));
      setLoading(false);
    });
  }, [jobId]);

  const handleHire = async (app) => {
    setActionLoading(app.id);
    try {
      await updateApplicationStatus(app.id, 'accepted');
      await updateJob(jobId, { assignedWorkerId: app.workerId, status: 'in_progress' });
      setApplicants(prev => prev.map(a => ({
        ...a,
        status: a.id === app.id ? 'accepted' : a.status === 'pending' ? 'rejected' : a.status
      })));
    } finally {
      setActionLoading('');
    }
  };

  const handleReject = async (app) => {
    setActionLoading(app.id);
    try {
      await updateApplicationStatus(app.id, 'rejected');
      setApplicants(prev => prev.map(a => a.id === app.id ? { ...a, status: 'rejected' } : a));
    } finally {
      setActionLoading('');
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        <Link to="/contractor" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="section-title">Applicants for <span className="gradient-text">{job?.title}</span></h1>
          <p className="section-subtitle">{applicants.length} workers applied · Sorted by match score</p>
        </div>

        {applicants.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-text-muted font-body">No applicants yet. Check back soon.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {applicants.map(app => (
              <div key={app.id} className={`card border-2 transition-all ${
                app.status === 'accepted' ? 'border-success/50 bg-success/5' :
                app.status === 'rejected' ? 'border-card-border opacity-60' : 'border-card-border hover:border-accent/40'
              }`}>
                <div className="flex flex-col sm:flex-row gap-4 items-start justify-between">
                  <div className="flex gap-4 items-center">
                    <TrustScoreCircle score={app.worker?.trustScore || 0} size={70} />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-heading font-bold text-text-primary">{app.worker?.name || 'Worker'}</h3>
                        {app.match >= 80 && <span className="badge-green text-xs">⭐ Top Match</span>}
                        {app.status === 'accepted' && <span className="badge-green">✅ Hired</span>}
                        {app.status === 'rejected' && <span className="badge-red">❌ Rejected</span>}
                      </div>
                      <p className="text-text-muted text-sm font-body mt-0.5">
                        📍 {app.worker?.location || 'N/A'} · ⭐ {app.worker?.avgRating?.toFixed(1) || '0'} avg rating · {app.worker?.jobsCompleted || 0} jobs done
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(app.worker?.badges || []).slice(0, 3).map(b => <BadgeChip key={b} badge={b} />)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 sm:flex-shrink-0">
                    <div className="text-right">
                      <div className="font-mono font-bold text-2xl text-accent">{app.match}%</div>
                      <div className="text-text-muted text-xs font-body">Match Score</div>
                    </div>

                    {app.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          id={`hire-${app.id}`}
                          onClick={() => handleHire(app)}
                          disabled={actionLoading === app.id}
                          className="btn-primary py-2 px-4 text-sm"
                        >
                          {actionLoading === app.id ? '...' : '✅ Hire'}
                        </button>
                        <button
                          id={`reject-${app.id}`}
                          onClick={() => handleReject(app)}
                          disabled={actionLoading === app.id}
                          className="btn-danger py-2 px-4 text-sm"
                        >
                          ❌
                        </button>
                      </div>
                    )}

                    <Link to={`/profile/${app.workerId}`} className="text-trust text-xs font-heading hover:underline">
                      View Profile →
                    </Link>
                  </div>
                </div>

                {/* Match breakdown */}
                <div className="mt-4 pt-4 border-t border-card-border grid grid-cols-3 gap-4 text-center">
                  {[
                    { label: 'Skill Match', val: (app.worker?.skills || []).includes(job?.skillRequired) ? 40 : 0, max: 40 },
                    { label: 'Trust Score', val: Math.min(Math.round((app.worker?.trustScore || 0) / 100 * 30), 30), max: 30 },
                    { label: 'Distance', val: 30, max: 30 },
                  ].map(m => (
                    <div key={m.label}>
                      <div className="text-xs text-text-muted font-body mb-1">{m.label}</div>
                      <div className="progress-bar">
                        <div className="progress-fill bg-accent" style={{ width: `${(m.val / m.max) * 100}%` }} />
                      </div>
                      <div className="font-mono text-xs text-accent mt-1">{m.val}/{m.max}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
