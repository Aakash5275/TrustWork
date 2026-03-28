import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getContractorWorkforce } from '../firebase/firestore';
import TrustScoreCircle from '../components/TrustScoreCircle';
import LoadingSpinner from '../components/LoadingSpinner';

function exportCSV(data) {
  const rows = [
    ['Name', 'Location', 'Trust Score', 'Jobs Done', 'Total Pay', 'Avg Rating'],
    ...data.map(d => [
      d.worker.name, d.worker.location, d.worker.trustScore || 0,
      d.jobs.length, d.totalPay, d.worker.avgRating?.toFixed(1) || 0,
    ])
  ];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'workforce.csv'; a.click();
}

export default function ContractorWorkforceHistory() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [workforce, setWorkforce] = useState([]);
  const [loading, setLoading] = useState(true);
  const [skillFilter, setSkillFilter] = useState('All');

  useEffect(() => {
    if (!currentUser) return;
    getContractorWorkforce(currentUser.uid)
      .then(w => { setWorkforce(w); setLoading(false); });
  }, [currentUser?.uid]);

  const skills = ['All', ...new Set(workforce.flatMap(w => w.worker.skills || []))];
  const filtered = skillFilter === 'All' ? workforce : workforce.filter(w => (w.worker.skills || []).includes(skillFilter));

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        <Link to="/contractor" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="section-title">Workforce <span className="gradient-text">History</span></h1>
            <p className="section-subtitle">All workers who've worked for you.</p>
          </div>
          {workforce.length > 0 && (
            <button id="export-csv-btn" onClick={() => exportCSV(workforce)} className="btn-ghost py-2 px-4 text-sm whitespace-nowrap">
              📤 Export CSV
            </button>
          )}
        </div>

        {/* Skill filter */}
        {skills.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {skills.slice(0, 10).map(s => (
              <button
                key={s}
                onClick={() => setSkillFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-heading font-semibold border transition-all ${
                  skillFilter === s ? 'border-accent bg-accent/20 text-accent' : 'border-card-border bg-dark-2 text-text-muted hover:border-accent/40'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">👷</div>
            <h3 className="font-heading font-bold text-xl text-text-primary mb-2">No workforce history yet</h3>
            <p className="text-text-muted font-body mb-4">Complete jobs to see your worker history here.</p>
            <Link to="/post-job" className="btn-primary inline-flex">Post a Job</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(({ worker, jobs, totalPay, lastWorked }) => {
              const lastDate = lastWorked?.toDate?.()?.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) || 'N/A';
              const avgRatingGiven = jobs.length > 0
                ? (jobs.reduce((s, j) => s + (j.ratingGiven || 0), 0) / jobs.length).toFixed(1)
                : 'N/A';
              return (
                <div key={worker.id} className="card hover:border-accent/40 transition-colors">
                  <div className="flex flex-col sm:flex-row gap-4 items-start justify-between">
                    <div className="flex gap-4 items-center">
                      <TrustScoreCircle score={worker.trustScore || 0} size={65} />
                      <div>
                        <h3 className="font-heading font-bold text-text-primary">{worker.name}</h3>
                        <p className="text-text-muted text-sm font-body mt-0.5">
                          📍 {worker.location} · Last worked: {lastDate}
                        </p>
                        <p className="text-text-muted text-sm font-body mt-0.5">
                          {jobs.length} job{jobs.length !== 1 ? 's' : ''} · ₹{totalPay.toLocaleString()} total paid
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-wrap sm:flex-shrink-0">
                      <button
                        onClick={() => navigate(`/post-job?workerId=${worker.id}`)}
                        className="btn-primary py-2 px-4 text-xs font-heading"
                      >
                        🔄 Hire Again
                      </button>
                      <Link to={`/profile/${worker.id}`} className="btn-ghost py-2 px-4 text-xs font-heading">
                        👤 Profile
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
