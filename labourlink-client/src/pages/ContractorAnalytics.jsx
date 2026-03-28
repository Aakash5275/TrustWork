import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend,
} from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';

const COLORS = ['#F97316', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function ContractorAnalytics() {
  const { currentUser } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('all'); // '30' | '90' | 'all'

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'jobs'), where('contractorId', '==', currentUser.uid), orderBy('createdAt', 'desc'));
    getDocs(q).then(snap => {
      setJobs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
  }, [currentUser?.uid]);

  const cutoff = range === 'all' ? null : new Date(Date.now() - Number(range) * 86400000);
  const filtered = cutoff ? jobs.filter(j => (j.createdAt?.toDate?.() || new Date()) >= cutoff) : jobs;

  // Monthly jobs posted
  const monthlyMap = {};
  filtered.forEach(j => {
    const d = j.createdAt?.toDate?.() || new Date();
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const label = d.toLocaleString('default', { month: 'short', year: '2-digit' });
    if (!monthlyMap[key]) monthlyMap[key] = { label, jobs: 0, spend: 0 };
    monthlyMap[key].jobs += 1;
    monthlyMap[key].spend += j.payAmount * (j.durationDays || 1);
  });
  const monthlyData = Object.entries(monthlyMap).sort(([a],[b])=>a.localeCompare(b)).map(([,v])=>v);

  // Skill distribution
  const skillMap = {};
  filtered.forEach(j => {
    const s = j.skillRequired || 'Other';
    skillMap[s] = (skillMap[s] || 0) + 1;
  });
  const skillData = Object.entries(skillMap).map(([name, value]) => ({ name, value }));

  const totalSpend = filtered.filter(j => j.status === 'completed').reduce((s, j) => s + (j.payAmount * (j.durationDays || 1)), 0);
  const completed = filtered.filter(j => j.status === 'completed').length;
  const activeJobs = filtered.filter(j => j.status === 'open').length;

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        <Link to="/contractor" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="section-title">Hiring <span className="gradient-text">Analytics</span></h1>
            <p className="section-subtitle">Insights into your hiring trends and spend.</p>
          </div>
          <div className="flex gap-2">
            {[['30','30 Days'],['90','90 Days'],['all','All Time']].map(([val, label]) => (
              <button
                key={val}
                id={`range-${val}`}
                onClick={() => setRange(val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-heading font-semibold border transition-all ${
                  range === val ? 'border-accent bg-accent/20 text-accent' : 'border-card-border text-text-muted hover:border-accent/40'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Jobs Posted', value: filtered.length, icon: '📋', color: 'text-text-primary' },
            { label: 'Completed', value: completed, icon: '✅', color: 'text-success' },
            { label: 'Active Now', value: activeJobs, icon: '🔥', color: 'text-accent' },
            { label: 'Total Spend', value: `₹${totalSpend.toLocaleString()}`, icon: '💰', color: 'text-warning' },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`font-mono font-bold text-2xl ${s.color}`}>{s.value}</div>
              <div className="text-text-muted text-xs font-body mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Monthly Jobs Posted */}
          <div className="card">
            <h2 className="font-heading font-bold text-lg text-text-primary mb-4">📊 Jobs Posted by Month</h2>
            {monthlyData.length === 0 ? (
              <div className="text-center py-8 text-text-muted font-body">No data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="label" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 12 }} labelStyle={{ color: '#F9FAFB' }} />
                  <Bar dataKey="jobs" fill="#3B82F6" radius={[4,4,0,0]} name="Jobs" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Monthly Spend */}
          <div className="card">
            <h2 className="font-heading font-bold text-lg text-text-primary mb-4">💳 Monthly Spend (₹)</h2>
            {monthlyData.length === 0 ? (
              <div className="text-center py-8 text-text-muted font-body">No data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="label" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} tickFormatter={v => `₹${v.toLocaleString()}`} />
                  <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 12 }} formatter={v => [`₹${v.toLocaleString()}`, 'Spend']} />
                  <Line type="monotone" dataKey="spend" stroke="#F97316" strokeWidth={2} dot={{ fill: '#F97316' }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Skill distribution */}
          <div className="card">
            <h2 className="font-heading font-bold text-lg text-text-primary mb-4">🛠️ Skills Hired Most</h2>
            {skillData.length === 0 ? (
              <div className="text-center py-8 text-text-muted font-body">No data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={skillData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {skillData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 12 }} />
                  <Legend wrapperStyle={{ color: '#9CA3AF', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Summary cards */}
          <div className="card">
            <h2 className="font-heading font-bold text-lg text-text-primary mb-4">📋 Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-card-border">
                <span className="text-text-muted font-body text-sm">Completion Rate</span>
                <span className="font-mono font-bold text-success">
                  {filtered.length > 0 ? Math.round(completed / filtered.length * 100) : 0}%
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-card-border">
                <span className="text-text-muted font-body text-sm">Avg Pay Per Job</span>
                <span className="font-mono font-bold text-accent">
                  ₹{filtered.length > 0 ? Math.round(totalSpend / Math.max(completed, 1)).toLocaleString() : 0}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-card-border">
                <span className="text-text-muted font-body text-sm">Top Skill Hired</span>
                <span className="font-heading font-semibold text-text-primary text-sm">
                  {skillData.sort((a,b) => b.value - a.value)[0]?.name || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-text-muted font-body text-sm">Total Spend</span>
                <span className="font-mono font-bold text-warning">₹{totalSpend.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
