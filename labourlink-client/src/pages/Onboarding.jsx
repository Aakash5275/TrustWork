import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createUser } from '../firebase/firestore';

const SKILLS = [
  'Masonry', 'Plastering', 'Plumbing', 'Electrical', 'Carpentry',
  'Welding', 'Painting', 'Tiling', 'Roofing', 'Steel Fixing',
  'Concrete Work', 'Excavation', 'Scaffolding', 'Waterproofing', 'Finishing',
];

const STEPS = ['Role', 'Profile', 'Skills'];

export default function Onboarding() {
  const { currentUser, refreshUserDoc } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    role: '',
    name: '',
    phone: currentUser?.phoneNumber?.replace('+91', '') || '',
    location: '',
    skills: [],
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleSkill = (s) => {
    set('skills', form.skills.includes(s)
      ? form.skills.filter(x => x !== s)
      : [...form.skills, s]
    );
  };

  const handleFinish = async () => {
    setError('');
    setLoading(true);
    try {
      await createUser(currentUser.uid, {
        role: form.role,
        name: form.name,
        phone: form.phone || currentUser.phoneNumber || '',
        email: currentUser.email || '',
        location: form.location,
        skills: form.role === 'worker' ? form.skills : [],
        photoURL: currentUser.photoURL || '',
      });
      await refreshUserDoc();
      navigate(form.role === 'worker' ? '/worker' : '/contractor');
    } catch (err) {
      setError(err.message || 'Failed to save profile.');
    } finally {
      setLoading(false);
    }
  };

  const canNext = () => {
    if (step === 0) return form.role !== '';
    if (step === 1) return form.name.trim() !== '' && form.location.trim() !== '';
    return true;
  };

  const next = () => {
    if (step === 1 && form.role === 'contractor') { handleFinish(); return; }
    if (step < 2) setStep(s => s + 1);
    else handleFinish();
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4 pt-16">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />

      <div className="relative z-10 w-full max-w-lg animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="font-heading font-bold text-3xl text-text-primary mb-2">
            Labour<span className="text-accent">Link</span>
          </div>
          <p className="text-text-muted font-body">Set up your profile in {STEPS.length} steps</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-heading font-bold flex-shrink-0 transition-all duration-300 ${
                i < step ? 'bg-success text-white' : i === step ? 'bg-accent text-white' : 'bg-card border border-card-border text-text-muted'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs font-heading hidden sm:block ${i === step ? 'text-accent font-semibold' : 'text-text-muted'}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 transition-all duration-300 ${i < step ? 'bg-success' : 'bg-card-border'}`} />}
            </div>
          ))}
        </div>

        <div className="card">
          {error && (
            <div className="bg-danger/10 border border-danger/30 rounded-xl px-4 py-3 mb-4 text-danger text-sm font-body">
              {error}
            </div>
          )}

          {/* Step 0: Role */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-heading font-bold text-2xl text-text-primary">Who are you?</h2>
              <p className="text-text-muted font-body text-sm">Choose your role to personalize your experience.</p>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <button
                  id="onboard-worker"
                  onClick={() => set('role', 'worker')}
                  className={`p-6 rounded-2xl border-2 text-center transition-all duration-200 hover:scale-[1.02] ${
                    form.role === 'worker'
                      ? 'border-accent bg-accent/10 shadow-accent'
                      : 'border-card-border bg-card hover:border-accent/50'
                  }`}
                >
                  <div className="text-5xl mb-3">🔨</div>
                  <div className="font-heading font-bold text-lg text-text-primary">Worker</div>
                  <div className="text-text-muted text-xs font-body mt-1">Find jobs, build trust score</div>
                </button>

                <button
                  id="onboard-contractor"
                  onClick={() => set('role', 'contractor')}
                  className={`p-6 rounded-2xl border-2 text-center transition-all duration-200 hover:scale-[1.02] ${
                    form.role === 'contractor'
                      ? 'border-trust bg-trust/10 shadow-trust'
                      : 'border-card-border bg-card hover:border-trust/50'
                  }`}
                >
                  <div className="text-5xl mb-3">🏗️</div>
                  <div className="font-heading font-bold text-lg text-text-primary">Contractor</div>
                  <div className="text-text-muted text-xs font-body mt-1">Post jobs, hire workers</div>
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Profile */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-heading font-bold text-2xl text-text-primary">Your Profile</h2>
              <p className="text-text-muted font-body text-sm">Tell us a bit about yourself.</p>

              <div>
                <label className="label">Full Name *</label>
                <input
                  id="onboard-name"
                  type="text"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="Ramesh Kumar"
                  className="input-field"
                  required
                />
              </div>

              {form.role === 'worker' && (
                <div>
                  <label className="label">Phone Number</label>
                  <div className="flex gap-2">
                    <div className="input-field w-20 text-center text-text-muted flex-shrink-0">+91</div>
                    <input
                      id="onboard-phone"
                      type="tel"
                      value={form.phone}
                      onChange={e => set('phone', e.target.value)}
                      placeholder="98765 43210"
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="label">Location / City *</label>
                <input
                  id="onboard-location"
                  type="text"
                  value={form.location}
                  onChange={e => set('location', e.target.value)}
                  placeholder="Mumbai, Maharashtra"
                  className="input-field"
                  required
                />
              </div>
            </div>
          )}

          {/* Step 2: Skills (workers only) */}
          {step === 2 && form.role === 'worker' && (
            <div className="space-y-4">
              <h2 className="font-heading font-bold text-2xl text-text-primary">Your Skills</h2>
              <p className="text-text-muted font-body text-sm">Select all skills you have. ({form.skills.length} selected)</p>

              <div className="flex flex-wrap gap-2 mt-4">
                {SKILLS.map(skill => (
                  <button
                    key={skill}
                    id={`skill-${skill.replace(/\s+/g, '-').toLowerCase()}`}
                    onClick={() => toggleSkill(skill)}
                    className={`px-4 py-2 rounded-xl text-sm font-heading font-semibold border-2 transition-all duration-150 hover:scale-105 ${
                      form.skills.includes(skill)
                        ? 'border-accent bg-accent/20 text-accent'
                        : 'border-card-border bg-card text-text-muted hover:border-accent/50'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Next / Finish button */}
          <div className="mt-8 flex gap-3">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="btn-ghost flex-1">
                ← Back
              </button>
            )}
            <button
              id="onboard-next"
              onClick={next}
              disabled={!canNext() || loading}
              className="btn-primary flex-1"
            >
              {loading ? '⏳ Saving...' : step === (form.role === 'worker' ? 2 : 1) ? '🚀 Get Started' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
