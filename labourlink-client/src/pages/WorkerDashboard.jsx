import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getWorkerApplications } from '../firebase/firestore';
import TrustScoreCircle from '../components/TrustScoreCircle';
import BadgeChip from '../components/BadgeChip';
import SkillBadge from '../components/SkillBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export default function WorkerDashboard() {
  const { userDoc, currentUser } = useAuth();
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    getWorkerApplications(currentUser.uid)
      .then(apps => setRecentJobs(apps.slice(0, 5)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [currentUser?.uid]);

  if (!userDoc) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  const stats = [
    { label: 'Jobs Done', value: userDoc.jobsCompleted || 0, icon: '💼', color: 'text-accent' },
    { label: 'Avg Rating', value: userDoc.avgRating ? `${userDoc.avgRating.toFixed(1)} ⭐` : 'N/A', icon: '⭐', color: 'text-warning' },
    { label: 'Skills', value: (userDoc.skills || []).length, icon: '🛠️', color: 'text-trust' },
  ];

  const statusColors = {
    pending: 'badge-gray',
    accepted: 'badge-green',
    rejected: 'badge-red',
    completed: 'badge-blue',
  };

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        {/* Welcome */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="font-heading font-bold text-3xl md:text-4xl text-text-primary">
              Welcome back, <span className="gradient-text">{(userDoc.name || 'Worker').split(' ')[0]}</span> 👋
            </h1>
            <p className="text-text-muted font-body mt-1">Here's your work overview.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/jobs" id="find-jobs-btn" className="btn-primary">
              🔍 Find Jobs
            </Link>
            <Link to={`/profile/${currentUser.uid}`} className="btn-ghost">
              My Profile
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Trust Score */}
          <div className="lg:col-span-1">
            <div className="card text-center glow-accent">
              <h2 className="font-heading font-bold text-lg text-text-muted mb-4">Your Trust Score</h2>
              <div className="flex justify-center mb-4">
                <TrustScoreCircle score={userDoc.trustScore || 0} size={160} />
              </div>
              <div className="progress-bar mb-2">
                <div
                  className="progress-fill bg-gradient-to-r from-accent to-warning"
                  style={{ width: `${userDoc.trustScore || 0}%` }}
                />
              </div>
              <p className="text-text-muted text-xs font-body mt-2">
                {(userDoc.trustScore || 0) < 40 ? '🔴 Keep completing jobs to grow' :
                 (userDoc.trustScore || 0) < 70 ? '🟡 Growing steadily' : '🟢 High trust worker!'}
              </p>
            </div>

            {/* Badges */}
            {(userDoc.badges || []).length > 0 && (
              <div className="card mt-4">
                <h3 className="font-heading font-semibold text-text-primary mb-3">🏅 Your Badges</h3>
                <div className="flex flex-wrap gap-2">
                  {(userDoc.badges || []).map(b => <BadgeChip key={b} badge={b} />)}
                </div>
              </div>
            )}
          </div>

          {/* Right: Stats + Recent */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              {stats.map(s => (
                <div key={s.label} className="card text-center">
                  <div className="text-3xl mb-1">{s.icon}</div>
                  <div className={`font-mono font-bold text-2xl ${s.color}`}>{s.value}</div>
                  <div className="text-text-muted text-xs font-body mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Skills */}
            <div className="card">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-heading font-semibold text-text-primary">🛠️ Your Skills</h3>
                <Link to={`/profile/${currentUser.uid}`} className="text-accent text-sm hover:underline font-heading">
                  View All
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {(userDoc.skills || []).slice(0, 8).map(s => <SkillBadge key={s} skill={s} />)}
                {(userDoc.skills || []).length === 0 && (
                  <p className="text-text-muted text-sm font-body">No skills added yet. Complete jobs to earn AI-extracted skills.</p>
                )}
              </div>
            </div>

            {/* Recent Applications */}
            <div className="card">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-heading font-semibold text-text-primary">📋 Recent Applications</h3>
                <Link to="/worker/history" className="text-accent text-sm hover:underline font-heading">
                  View History
                </Link>
              </div>
              {loading ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <div key={i} className="shimmer h-14 rounded-xl" />)}
                </div>
              ) : recentJobs.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-3">📭</div>
                  <p className="text-text-muted font-body">No applications yet.</p>
                  <Link to="/jobs" className="btn-primary mt-4 inline-flex">Find Jobs</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentJobs.map(app => (
                    <div key={app.id} className="flex items-center justify-between p-3 bg-dark-2 rounded-xl border border-card-border">
                      <div>
                        <div className="font-heading font-semibold text-text-primary text-sm">
                          {app.jobTitle || 'Job'}
                        </div>
                        <div className="text-text-muted text-xs font-body mt-0.5">
                          {app.appliedAt?.toDate?.()?.toLocaleDateString() || 'Recently'}
                        </div>
                      </div>
                      <span className={statusColors[app.status] || 'badge-gray'}>
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick links */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { to: '/worker/history', label: 'Work History', icon: '📅' },
                { to: '/worker/earnings', label: 'Earnings', icon: '💰' },
                { to: '/worker/resume', label: 'AI Resume', icon: '📄' },
                { to: '/worker/endorsements', label: 'Endorsements', icon: '🤝' },
              ].map(link => (
                <Link key={link.to} to={link.to} className="card-hover text-center py-4">
                  <div className="text-2xl mb-1">{link.icon}</div>
                  <div className="font-heading font-semibold text-xs text-text-muted">{link.label}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
