import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';

export default function WorkerEarnings() {
  const { currentUser, userDoc } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'jobs'), where('assignedWorkerId', '==', currentUser.uid));
    getDocs(q).then(snap => {
      setJobs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
  }, [currentUser?.uid]);

  const completed = jobs.filter(j => j.status === 'completed');
  const inProgress = jobs.filter(j => j.status === 'in_progress');
  const totalEarned = completed.reduce((s, j) => s + (j.payAmount * (j.durationDays || 1)), 0);
  const upcoming = inProgress.reduce((s, j) => s + (j.payAmount * (j.durationDays || 1)), 0);

  // Monthly earnings chart data
  const monthlyMap = {};
  completed.forEach(j => {
    const date = j.createdAt?.toDate?.() || new Date();
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const label = date.toLocaleString('default', { month: 'short', year: '2-digit' });
    if (!monthlyMap[key]) monthlyMap[key] = { label, earned: 0, jobs: 0 };
    monthlyMap[key].earned += j.payAmount * (j.durationDays || 1);
    monthlyMap[key].jobs += 1;
  });
  const chartData = Object.entries(monthlyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([, v]) => v);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        <Link to="/worker" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="section-title">💰 Earnings <span className="gradient-text">Tracker</span></h1>
          <p className="section-subtitle">Track your income from all jobs.</p>
        </div>

        {/* Big number */}
        <div className="card bg-gradient-to-br from-accent/10 to-dark border-accent/30 text-center mb-6">
          <div className="text-text-muted font-body text-sm mb-2">Total Earned (All Time)</div>
          <div className="font-mono font-bold text-5xl gradient-text">₹{totalEarned.toLocaleString()}</div>
          <div className="text-text-muted font-body text-sm mt-2">from {completed.length} completed jobs</div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Completed Jobs', value: completed.length, icon: '✅', color: 'text-success' },
            { label: 'In Progress', value: inProgress.length, icon: '⚙️', color: 'text-trust' },
            { label: 'Upcoming Pay', value: `₹${upcoming.toLocaleString()}`, icon: '⏳', color: 'text-warning' },
            { label: 'Avg Per Job', value: completed.length > 0 ? `₹${Math.round(totalEarned / completed.length).toLocaleString()}` : '₹0', icon: '📊', color: 'text-accent' },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`font-mono font-bold text-xl ${s.color}`}>{s.value}</div>
              <div className="text-text-muted text-xs font-body mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Monthly Chart */}
        {chartData.length > 0 && (
          <div className="card mb-6">
            <h2 className="font-heading font-bold text-lg text-text-primary mb-4">📈 Monthly Earnings</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="label" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 12 }} tickFormatter={v => `₹${v.toLocaleString()}`} />
                <Tooltip
                  contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 12 }}
                  labelStyle={{ color: '#F9FAFB', fontFamily: 'Space Grotesk' }}
                  formatter={v => [`₹${v.toLocaleString()}`, 'Earned']}
                />
                <Bar dataKey="earned" fill="#F97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Job breakdown */}
        <div className="card">
          <h2 className="font-heading font-bold text-lg text-text-primary mb-4">💼 Job Breakdown</h2>
          {completed.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-5xl mb-3">💼</div>
              <p className="text-text-muted font-body">No completed jobs yet.</p>
              <Link to="/jobs" className="btn-primary mt-4 inline-flex">Find Jobs</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {completed.map(job => (
                <div key={job.id} className="flex items-center justify-between p-4 bg-dark-2 rounded-xl border border-card-border hover:border-accent/40 transition-colors">
                  <div>
                    <div className="font-heading font-semibold text-text-primary">{job.title}</div>
                    <div className="text-text-muted text-sm font-body mt-0.5">
                      📍 {job.location} · {job.durationDays || 1} day{(job.durationDays || 1) > 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-accent">₹{(job.payAmount * (job.durationDays || 1)).toLocaleString()}</div>
                    <div className="text-text-muted text-xs font-body">₹{job.payAmount}/day</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming */}
        {inProgress.length > 0 && (
          <div className="card mt-4">
            <h2 className="font-heading font-bold text-lg text-text-primary mb-4">⏳ Upcoming Pay</h2>
            <div className="space-y-3">
              {inProgress.map(job => (
                <div key={job.id} className="flex items-center justify-between p-4 bg-trust/5 rounded-xl border border-trust/30">
                  <div>
                    <div className="font-heading font-semibold text-text-primary">{job.title}</div>
                    <div className="text-text-muted text-sm font-body">In Progress · {job.durationDays || 1} day(s)</div>
                  </div>
                  <div className="font-mono font-bold text-trust">~₹{(job.payAmount * (job.durationDays || 1)).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
