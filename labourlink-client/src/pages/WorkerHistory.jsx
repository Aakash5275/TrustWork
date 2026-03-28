import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getWorkerApplications } from '../firebase/firestore';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_COLORS = {
  pending: 'badge-gray',
  accepted: 'badge-green',
  rejected: 'badge-red',
  completed: 'badge-blue',
};

const STATUS_ICONS = {
  pending: '⏳',
  accepted: '✅',
  rejected: '❌',
  completed: '🏁',
};

export default function WorkerHistory() {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  useEffect(() => {
    if (!currentUser) return;
    getWorkerApplications(currentUser.uid)
      .then(apps => { setApplications(apps); setLoading(false); });
  }, [currentUser?.uid]);

  const filtered = applications.filter(a => filter === 'all' || a.status === filter);
  const paginated = filtered.slice(0, page * PER_PAGE);

  const totalEarned = applications
    .filter(a => a.status === 'completed')
    .reduce((sum, a) => sum + (a.payAmount || 0), 0);

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        <Link to="/worker" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="section-title">Work <span className="gradient-text">History</span></h1>
            <p className="section-subtitle">Your complete job timeline.</p>
          </div>
          <Link to="/worker/earnings" className="btn-ghost py-2 px-4 text-sm whitespace-nowrap">💰 View Earnings</Link>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Applied', value: applications.length, icon: '📋', color: 'text-text-primary' },
            { label: 'Completed', value: applications.filter(a => a.status === 'completed').length, icon: '✅', color: 'text-success' },
            { label: 'Accepted', value: applications.filter(a => a.status === 'accepted').length, icon: '🤝', color: 'text-trust' },
            { label: 'Total Earned', value: `₹${totalEarned.toLocaleString()}`, icon: '💰', color: 'text-accent' },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`font-mono font-bold text-xl ${s.color}`}>{s.value}</div>
              <div className="text-text-muted text-xs font-body mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {['all', 'pending', 'accepted', 'completed', 'rejected'].map(f => (
            <button
              key={f}
              id={`history-filter-${f}`}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-heading font-semibold border-2 transition-all capitalize ${
                filter === f ? 'border-accent bg-accent/20 text-accent' : 'border-card-border bg-card text-text-muted hover:border-accent/40'
              }`}
            >
              {f === 'all' ? '📋 All' : `${STATUS_ICONS[f]} ${f}`}
            </button>
          ))}
        </div>

        {/* Timeline */}
        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner /></div>
        ) : paginated.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-6xl mb-3">📭</div>
            <p className="text-text-muted font-body">No jobs found for this filter.</p>
            <Link to="/jobs" className="btn-primary mt-4 inline-flex">Find Jobs</Link>
          </div>
        ) : (
          <div className="relative space-y-4">
            {paginated.map((app, i) => (
              <div key={app.id} className="relative pl-10 animate-fade-in">
                {/* Timeline line */}
                {i < paginated.length - 1 && (
                  <div className="absolute left-4 top-8 bottom-[-16px] w-0.5 bg-card-border" />
                )}
                {/* Timeline dot */}
                <div className={`absolute left-2 top-5 w-4 h-4 rounded-full border-2 flex-shrink-0 ${
                  app.status === 'completed' ? 'border-success bg-success/30' :
                  app.status === 'accepted' ? 'border-trust bg-trust/30' :
                  app.status === 'rejected' ? 'border-danger bg-danger/30' : 'border-card-border bg-card'
                }`} />

                <div className="card hover:border-accent/40 transition-colors">
                  <div className="flex justify-between items-start gap-4 flex-wrap">
                    <div>
                      <h3 className="font-heading font-bold text-text-primary">{app.jobTitle || 'Job'}</h3>
                      <p className="text-text-muted text-sm font-body mt-1">
                        {app.appliedAt?.toDate?.()?.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) || 'Recent'}
                      </p>
                      {app.payAmount > 0 && (
                        <p className="text-accent font-mono font-bold text-sm mt-1">₹{app.payAmount.toLocaleString()}</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={STATUS_COLORS[app.status] || 'badge-gray'}>
                        {STATUS_ICONS[app.status]} {app.status}
                      </span>
                      <Link to={`/jobs/${app.jobId}`} className="text-trust text-xs font-heading hover:underline">
                        View Job →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load more */}
        {paginated.length < filtered.length && (
          <div className="text-center mt-8">
            <button onClick={() => setPage(p => p + 1)} className="btn-ghost px-8">
              Load More ({filtered.length - paginated.length} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
