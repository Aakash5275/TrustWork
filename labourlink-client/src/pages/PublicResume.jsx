import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getUser, getWorkerRatings, getWorkerEndorsements } from '../firebase/firestore';
import TrustScoreCircle from '../components/TrustScoreCircle';
import BadgeChip from '../components/BadgeChip';
import SkillBadge from '../components/SkillBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PublicResume() {
  const { workerId } = useParams();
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
      setWorker(w); setRatings(r); setEndorsements(e); setLoading(false);
    });
  }, [workerId]);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;
  if (!worker) return (
    <div className="min-h-screen bg-dark flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">❌</div>
        <p className="text-text-muted font-body">Resume not found.</p>
        <Link to="/" className="btn-primary mt-4 inline-flex">Go Home</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-dark print:bg-white">
      {/* Header bar */}
      <div className="bg-dark-2 border-b border-card-border px-6 py-3 flex justify-between items-center no-print">
        <Link to="/" className="font-heading font-bold text-xl text-text-primary">
          Labour<span className="text-accent">Link</span>
        </Link>
        <button
          id="print-resume-btn"
          onClick={() => window.print()}
          className="btn-ghost py-2 px-4 text-sm"
        >
          🖨️ Print / Save PDF
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="card mb-6 text-center">
          {worker.photoURL ? (
            <img src={worker.photoURL} alt={worker.name} className="w-24 h-24 rounded-full mx-auto border-4 border-accent object-cover mb-4" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-accent/20 border-4 border-accent flex items-center justify-center text-4xl mx-auto mb-4">👷</div>
          )}
          <h1 className="font-heading font-bold text-3xl text-text-primary">{worker.name}</h1>
          <p className="text-text-muted font-body mt-2">📍 {worker.location} · {worker.jobsCompleted || 0} jobs completed</p>

          <div className="flex justify-center mt-4">
            <TrustScoreCircle score={worker.trustScore || 0} size={100} />
          </div>
          <p className="text-text-muted text-xs font-body mt-1">Verified Trust Score</p>

          {(worker.badges || []).length > 0 && (
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {(worker.badges || []).map(b => <BadgeChip key={b} badge={b} />)}
            </div>
          )}
        </div>

        {/* Skills */}
        <div className="card mb-4">
          <h2 className="font-heading font-bold text-xl text-text-primary mb-3">🛠️ Skills</h2>
          <div className="flex flex-wrap gap-2">
            {(worker.skills || []).map(s => <SkillBadge key={s} skill={s} />)}
            {(worker.skills || []).length === 0 && <p className="text-text-muted font-body text-sm">No skills on record.</p>}
          </div>
        </div>

        {/* Work History */}
        {ratings.length > 0 && (
          <div className="card mb-4">
            <h2 className="font-heading font-bold text-xl text-text-primary mb-4">💼 Work Experience</h2>
            <div className="space-y-4">
              {ratings.map(r => (
                <div key={r.id} className="flex gap-4 pb-4 border-b border-card-border last:border-0">
                  <div className="w-10 h-10 bg-warning/20 rounded-full flex items-center justify-center font-mono font-bold text-warning flex-shrink-0">
                    {r.rating}⭐
                  </div>
                  <div>
                    <div className="font-heading font-semibold text-text-primary">{r.jobTitle}</div>
                    <div className="text-text-muted text-sm font-body">Contractor: {r.contractorName}</div>
                    {r.feedback && <p className="text-text-muted text-sm font-body italic mt-1">"{r.feedback}"</p>}
                    {r.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {r.tags.map(t => <span key={t} className="badge-orange text-xs">{t}</span>)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Endorsements */}
        {endorsements.length > 0 && (
          <div className="card mb-4">
            <h2 className="font-heading font-bold text-xl text-text-primary mb-4">🤝 Endorsements</h2>
            <div className="space-y-3">
              {endorsements.map(e => (
                <div key={e.id} className="p-4 bg-dark-2 rounded-xl border border-card-border">
                  <p className="text-text-primary font-body italic">"{e.text}"</p>
                  <p className="text-text-muted text-sm font-body mt-2">
                    — {e.contractorName} · Endorsed for: <span className="text-accent font-semibold">{e.skillEndorsed}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-text-muted text-xs font-body">
          <p>This resume is verified by <span className="text-accent font-heading font-semibold">LabourLink</span></p>
          <p className="mt-1">View live profile: <Link to={`/profile/${workerId}`} className="text-trust hover:underline">/profile/{workerId}</Link></p>
        </div>
      </div>
    </div>
  );
}
