import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getUser, getWorkerRatings, getWorkerEndorsements } from '../firebase/firestore';
import TrustScoreCircle from '../components/TrustScoreCircle';
import BadgeChip from '../components/BadgeChip';
import SkillBadge from '../components/SkillBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

export default function WorkerProfile() {
  const { workerId } = useParams();
  const { currentUser } = useAuth();
  const [worker, setWorker] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [endorsements, setEndorsements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getUser(workerId),
      getWorkerRatings(workerId),
      getWorkerEndorsements(workerId),
    ]).then(([w, r, e]) => {
      setWorker(w); setRatings(r); setEndorsements(e);
      setLoading(false);
    });
  }, [workerId]);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;
  if (!worker) return <div className="page-container page-header text-center text-text-muted">Worker not found.</div>;

  const isOwn = currentUser?.uid === workerId;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        {/* Hero Banner */}
        <div className="card bg-gradient-to-br from-accent/10 via-dark to-trust/10 border-accent/20 mb-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              {worker.photoURL ? (
                <img src={worker.photoURL} alt={worker.name} className="w-24 h-24 rounded-full object-cover border-4 border-accent" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-accent/20 border-4 border-accent flex items-center justify-center text-4xl">👷</div>
              )}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-success rounded-full border-2 border-dark" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h1 className="font-heading font-bold text-3xl text-text-primary">{worker.name}</h1>
              <p className="text-text-muted font-body mt-1">📍 {worker.location} · {worker.jobsCompleted || 0} jobs completed</p>
              <div className="flex flex-wrap gap-2 mt-3 justify-center md:justify-start">
                {(worker.badges || []).map(b => <BadgeChip key={b} badge={b} />)}
              </div>
            </div>
            <div className="flex-shrink-0 text-center">
              <TrustScoreCircle score={worker.trustScore || 0} size={120} />
              <div className="text-text-muted text-xs font-body mt-1">Trust Score</div>
            </div>
          </div>

          {isOwn && (
            <div className="flex gap-3 mt-6 pt-4 border-t border-card-border flex-wrap">
              <Link to="/worker/resume" className="btn-primary py-2 px-4 text-sm">📄 Generate Resume</Link>
              <Link to="/worker/endorsements" className="btn-ghost py-2 px-4 text-sm">🤝 Endorsements</Link>
              <Link to="/worker/history" className="btn-ghost py-2 px-4 text-sm">📅 Work History</Link>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Stats */}
            <div className="card">
              <h2 className="font-heading font-semibold text-text-primary mb-4">📊 Stats</h2>
              {[
                { label: 'Jobs Completed', value: worker.jobsCompleted || 0, icon: '💼' },
                { label: 'Avg Rating', value: `${worker.avgRating?.toFixed(1) || '0.0'} / 5.0`, icon: '⭐' },
                { label: 'Trust Score', value: worker.trustScore || 0, icon: '🛡️' },
                { label: 'Endorsements', value: endorsements.length, icon: '🤝' },
              ].map(s => (
                <div key={s.label} className="flex justify-between items-center py-2 border-b border-card-border last:border-0">
                  <span className="text-text-muted font-body text-sm">{s.icon} {s.label}</span>
                  <span className="font-mono font-bold text-text-primary">{s.value}</span>
                </div>
              ))}
            </div>

            {/* Skills */}
            <div className="card">
              <h2 className="font-heading font-semibold text-text-primary mb-3">🛠️ Skills</h2>
              <div className="flex flex-wrap gap-2">
                {(worker.skills || []).map(s => <SkillBadge key={s} skill={s} />)}
                {(worker.skills || []).length === 0 && <p className="text-text-muted text-sm font-body">No skills yet.</p>}
              </div>
            </div>

            {/* Endorsements */}
            {endorsements.length > 0 && (
              <div className="card">
                <h2 className="font-heading font-semibold text-text-primary mb-3">🤝 Endorsements</h2>
                <div className="space-y-3">
                  {endorsements.slice(0, 3).map(e => (
                    <div key={e.id} className="p-3 bg-dark-2 rounded-xl border border-card-border">
                      <p className="text-sm text-text-primary font-body italic">"{e.text}"</p>
                      <p className="text-xs text-text-muted font-body mt-1">— {e.contractorName} · {e.skillEndorsed}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Ratings / History */}
          <div className="md:col-span-2 space-y-4">
            {/* Work Gallery */}
            {(worker.workGallery || []).length > 0 && (
              <div className="card">
                <h2 className="font-heading font-semibold text-text-primary mb-4">📸 Work Gallery</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(worker.workGallery || []).map((url, i) => (
                    <img key={i} src={url} alt={`Work ${i+1}`} className="rounded-xl aspect-square object-cover border border-card-border hover:border-accent/50 transition-colors" />
                  ))}
                </div>
              </div>
            )}

            {/* Ratings */}
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-heading font-semibold text-text-primary">⭐ Ratings & Reviews</h2>
                <span className="text-text-muted font-body text-sm">{ratings.length} reviews</span>
              </div>

              {ratings.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">⭐</div>
                  <p className="text-text-muted font-body">No ratings yet. Complete jobs to get reviewed.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {ratings.map(r => (
                    <div key={r.id} className="p-4 bg-dark-2 rounded-xl border border-card-border">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-heading font-semibold text-text-primary text-sm">{r.jobTitle}</div>
                          <div className="text-text-muted text-xs font-body">by {r.contractorName}</div>
                        </div>
                        <div className="flex items-center gap-1 font-mono font-bold text-warning">
                          ⭐ {r.rating}/5
                        </div>
                      </div>
                      {r.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {r.tags.map(t => <span key={t} className="badge-orange">{t}</span>)}
                        </div>
                      )}
                      {r.feedback && <p className="text-text-muted text-sm font-body italic">"{r.feedback}"</p>}
                      {(r.proofBeforeURL || r.proofAfterURL) && (
                        <div className="flex gap-3 mt-3">
                          {r.proofBeforeURL && (
                            <div className="text-center">
                              <img src={r.proofBeforeURL} className="w-24 h-24 object-cover rounded-lg border border-card-border" alt="Before" />
                              <p className="text-xs text-text-muted mt-1 font-body">Before</p>
                            </div>
                          )}
                          {r.proofAfterURL && (
                            <div className="text-center">
                              <img src={r.proofAfterURL} className="w-24 h-24 object-cover rounded-lg border border-card-border" alt="After" />
                              <p className="text-xs text-text-muted mt-1 font-body">After</p>
                            </div>
                          )}
                        </div>
                      )}
                      <div className="text-right mt-2">
                        <span className="text-text-muted text-xs font-body">
                          {r.createdAt?.toDate?.()?.toLocaleDateString() || ''}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
