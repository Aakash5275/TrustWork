import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ContractorDashboard() {
  const { userDoc, currentUser } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, 'jobs'),
      where('contractorId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setJobs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [currentUser?.uid]);

  if (!userDoc) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  const activeJobs = jobs.filter(j => j.status === 'open');
  const completedJobs = jobs.filter(j => j.status === 'completed');
  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicants?.length || 0), 0);

  const statusColor = {
    open: 'badge-green',
    in_progress: 'badge-blue',
    completed: 'badge-gray',
    cancelled: 'badge-red',
  };

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="font-heading font-bold text-3xl md:text-4xl text-text-primary">
              Welcome, <span className="gradient-text-trust">{(userDoc.name || 'Contractor').split(' ')[0]}</span> 🏗️
            </h1>
            <p className="text-text-muted font-body mt-1">Manage your jobs and workforce.</p>
          </div>
          <Link to="/post-job" id="post-job-cta" className="btn-primary">
            + Post New Job
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Active Jobs', value: activeJobs.length, icon: '📋', color: 'text-success' },
            { label: 'Total Applicants', value: totalApplicants, icon: '👷', color: 'text-accent' },
            { label: 'Completed Jobs', value: completedJobs.length, icon: '✅', color: 'text-trust' },
            { label: 'Total Posted', value: jobs.length, icon: '📊', color: 'text-warning' },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className={`font-mono font-bold text-3xl ${s.color}`}>{s.value}</div>
              <div className="text-text-muted text-xs font-body mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Jobs list */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-heading font-bold text-xl text-text-primary">Your Jobs</h2>
                <Link to="/post-job" className="btn-primary py-2 px-4 text-sm">+ New Job</Link>
              </div>

              {loading ? (
                <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="shimmer h-20 rounded-xl" />)}</div>
              ) : jobs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📭</div>
                  <p className="text-text-muted font-body mb-4">No jobs posted yet.</p>
                  <Link to="/post-job" className="btn-primary inline-flex">Post Your First Job</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {jobs.map(job => (
                    <div key={job.id} className="bg-dark-2 border border-card-border rounded-xl p-4 hover:border-accent/40 transition-colors group">
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-heading font-semibold text-text-primary truncate">{job.title}</h3>
                            {job.urgent && <span className="urgent-badge">🔥 URGENT</span>}
                          </div>
                          <p className="text-text-muted text-sm font-body mt-1">
                            📍 {job.location} · 💰 ₹{job.payAmount?.toLocaleString()}/day · 👷 {job.applicants?.length || 0} applicants
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={statusColor[job.status] || 'badge-gray'}>{job.status}</span>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {job.status === 'open' && job.applicants?.length > 0 && (
                              <button
                                onClick={() => navigate(`/jobs/${job.id}/applicants`)}
                                className="text-xs font-heading text-accent hover:underline"
                              >
                                View Applicants
                              </button>
                            )}
                            {job.status === 'completed' && !job.rated && (
                              <button
                                onClick={() => navigate(`/rate/${job.id}`)}
                                className="text-xs font-heading text-warning hover:underline"
                              >
                                Rate Worker
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <div className="card">
              <h3 className="font-heading font-semibold text-text-primary mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { to: '/post-job', label: 'Post a New Job', icon: '➕', desc: 'Find the right workers' },
                  { to: '/contractor/workforce', label: 'Workforce History', icon: '👷', desc: "All workers you've hired" },
                  { to: '/contractor/analytics', label: 'Analytics', icon: '📊', desc: 'Hiring stats & spend' },
                  { to: '/notifications', label: 'Notifications', icon: '🔔', desc: 'Alerts & updates' },
                ].map(link => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="flex items-center gap-3 p-3 rounded-xl bg-dark-2 border border-card-border hover:border-accent/40 transition-all group"
                  >
                    <span className="text-2xl">{link.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-heading font-semibold text-sm text-text-primary group-hover:text-accent transition-colors">{link.label}</div>
                      <div className="text-text-muted text-xs font-body">{link.desc}</div>
                    </div>
                    <span className="text-text-muted group-hover:text-accent transition-colors">→</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="card bg-gradient-to-br from-trust/10 to-dark border-trust/30">
              <div className="text-3xl mb-2">🏗️</div>
              <h3 className="font-heading font-bold text-text-primary mb-1">Need workers fast?</h3>
              <p className="text-text-muted text-sm font-body mb-4">Post an urgent job and get applicants in minutes.</p>
              <Link to="/post-job" className="btn-trust text-sm py-2">Post Urgent Job</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
