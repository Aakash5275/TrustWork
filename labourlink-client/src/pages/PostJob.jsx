import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createJob } from '../firebase/firestore';

const SKILLS = ['Masonry', 'Plastering', 'Plumbing', 'Electrical', 'Carpentry',
  'Welding', 'Painting', 'Tiling', 'Roofing', 'Steel Fixing', 'Concrete Work',
  'Excavation', 'Scaffolding', 'Waterproofing', 'Finishing', 'General Labour'];

export default function PostJob() {
  const { userDoc, currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    skillRequired: '',
    description: '',
    location: '',
    payAmount: '',
    workerCount: 1,
    urgent: false,
    minTrustScore: 0,
    durationDays: 1,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const jobId = await createJob({
        ...form,
        payAmount: Number(form.payAmount),
        workerCount: Number(form.workerCount),
        minTrustScore: Number(form.minTrustScore),
        durationDays: Number(form.durationDays),
        contractorId: currentUser.uid,
        contractorName: userDoc.name,
        contractorPhone: userDoc.phone || '',
      });
      navigate(`/jobs/${jobId}`);
    } catch (err) {
      setError(err.message || 'Failed to post job.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header max-w-2xl">
        <Link to="/contractor" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="section-title">Post a <span className="gradient-text">New Job</span></h1>
          <p className="section-subtitle">Fill in the details to find the right workers.</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-5">
          {error && <div className="bg-danger/10 border border-danger/30 rounded-xl px-4 py-3 text-danger text-sm">{error}</div>}

          <div>
            <label className="label">Job Title *</label>
            <input id="job-title" type="text" value={form.title} onChange={e => set('title', e.target.value)}
              placeholder="e.g. Experienced Mason for Housing Project" className="input-field" required />
          </div>

          <div>
            <label className="label">Skill Required *</label>
            <select id="job-skill" value={form.skillRequired} onChange={e => set('skillRequired', e.target.value)}
              className="input-field" required>
              <option value="">Select a skill...</option>
              {SKILLS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Job Description *</label>
            <textarea id="job-description" value={form.description} onChange={e => set('description', e.target.value)}
              placeholder="Describe the work, site conditions, tools needed, etc." className="textarea-field min-h-[120px]" required />
          </div>

          <div>
            <label className="label">Location / Site Address *</label>
            <input id="job-location" type="text" value={form.location} onChange={e => set('location', e.target.value)}
              placeholder="e.g. Andheri West, Mumbai" className="input-field" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Daily Pay (₹) *</label>
              <input id="job-pay" type="number" value={form.payAmount} onChange={e => set('payAmount', e.target.value)}
                placeholder="e.g. 800" className="input-field" min="1" required />
            </div>
            <div>
              <label className="label">Duration (days)</label>
              <input id="job-duration" type="number" value={form.durationDays} onChange={e => set('durationDays', e.target.value)}
                className="input-field" min="1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Workers Needed</label>
              <input id="job-workers" type="number" value={form.workerCount} onChange={e => set('workerCount', e.target.value)}
                className="input-field" min="1" />
            </div>
            <div>
              <label className="label">Min Trust Score</label>
              <input id="job-trust" type="number" value={form.minTrustScore} onChange={e => set('minTrustScore', e.target.value)}
                className="input-field" min="0" max="100" placeholder="0 = any" />
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-danger/5 border border-danger/20 rounded-xl">
            <label className="relative inline-flex items-center cursor-pointer">
              <input id="job-urgent" type="checkbox" checked={form.urgent} onChange={e => set('urgent', e.target.checked)} className="sr-only peer" />
              <div className="w-11 h-6 bg-card-border peer-focus:ring-2 peer-focus:ring-danger/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-danger" />
            </label>
            <div>
              <div className="font-heading font-semibold text-text-primary text-sm">🔥 Mark as Urgent</div>
              <div className="text-text-muted text-xs font-body">Urgent jobs get highlighted and more visibility</div>
            </div>
          </div>

          <button id="post-job-submit" type="submit" className="btn-primary w-full text-lg" disabled={loading}>
            {loading ? '⏳ Posting...' : '🚀 Post Job'}
          </button>
        </form>
      </div>
    </div>
  );
}
