import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getWorkerRatings, getWorkerEndorsements } from '../firebase/firestore';
import TrustScoreCircle from '../components/TrustScoreCircle';
import BadgeChip from '../components/BadgeChip';
import SkillBadge from '../components/SkillBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function WorkerResume() {
  const { currentUser, userDoc } = useAuth();
  const [ratings, setRatings] = useState([]);
  const [endorsements, setEndorsements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [downloading, setDownloading] = useState(false);
  const resumeRef = useRef(null);

  useEffect(() => {
    if (!currentUser) return;
    Promise.all([
      getWorkerRatings(currentUser.uid),
      getWorkerEndorsements(currentUser.uid),
    ]).then(([r, e]) => { setRatings(r); setEndorsements(e); setLoading(false); });
  }, [currentUser?.uid]);

  const handleGenerateAI = async () => {
    setGenerating(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/ai/generate-resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          worker: userDoc,
          ratings: ratings.slice(0, 10),
          endorsements: endorsements.slice(0, 5),
        }),
      });
      const data = await res.json();
      setAiSummary(data.summary || 'Experienced construction worker with proven expertise.');
    } catch {
      setAiSummary('Dedicated and skilled construction worker with a strong track record of completing jobs on time.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!resumeRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(resumeRef.current, { scale: 2, backgroundColor: '#0F0F0F' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${userDoc?.name || 'Worker'}_LabourLink_Resume.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  if (loading || !userDoc) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  const publicResumeUrl = `${window.location.origin}/resume/${currentUser.uid}`;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        <Link to="/worker" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="section-title">AI <span className="gradient-text">Resume Generator</span></h1>
            <p className="section-subtitle">Build your professional resume from your work history.</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button id="generate-ai-btn" onClick={handleGenerateAI} disabled={generating} className="btn-trust py-2 px-4 text-sm">
              {generating ? '⏳ Generating...' : '🤖 Generate with AI'}
            </button>
            <button id="download-pdf-btn" onClick={handleDownloadPDF} disabled={downloading} className="btn-primary py-2 px-4 text-sm">
              {downloading ? '⏳ Exporting...' : '⬇️ Download PDF'}
            </button>
            <button
              id="copy-link-btn"
              onClick={() => { navigator.clipboard.writeText(publicResumeUrl); }}
              className="btn-ghost py-2 px-4 text-sm"
            >
              🔗 Copy Link
            </button>
          </div>
        </div>

        {/* Resume Preview */}
        <div ref={resumeRef} className="card max-w-3xl mx-auto bg-dark border border-card-border">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-card-border">
            <div className="flex-shrink-0">
              {userDoc.photoURL ? (
                <img src={userDoc.photoURL} alt={userDoc.name} className="w-20 h-20 rounded-full border-4 border-accent object-cover" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-accent/20 border-4 border-accent flex items-center justify-center text-3xl">👷</div>
              )}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="font-heading font-bold text-3xl text-text-primary">{userDoc.name}</h2>
              <p className="text-text-muted font-body mt-1">📍 {userDoc.location} · 📱 {userDoc.phone || 'N/A'}</p>
              <p className="text-text-muted font-body text-sm">LabourLink Profile: {publicResumeUrl}</p>
            </div>
            <div className="flex-shrink-0">
              <TrustScoreCircle score={userDoc.trustScore || 0} size={90} />
              <p className="text-center text-xs text-text-muted font-body mt-1">Trust Score</p>
            </div>
          </div>

          {/* AI Summary */}
          {aiSummary && (
            <div className="py-5 border-b border-card-border">
              <h3 className="font-heading font-bold text-lg text-text-primary mb-2">Professional Summary</h3>
              <p className="text-text-muted font-body leading-relaxed">{aiSummary}</p>
            </div>
          )}

          {/* Skills */}
          <div className="py-5 border-b border-card-border">
            <h3 className="font-heading font-bold text-lg text-text-primary mb-3">🛠️ Skills</h3>
            <div className="flex flex-wrap gap-2">
              {(userDoc.skills || []).map(s => <SkillBadge key={s} skill={s} />)}
              {(userDoc.skills || []).length === 0 && <p className="text-text-muted font-body text-sm">Complete jobs to earn verified skills.</p>}
            </div>
          </div>

          {/* Badges */}
          {(userDoc.badges || []).length > 0 && (
            <div className="py-5 border-b border-card-border">
              <h3 className="font-heading font-bold text-lg text-text-primary mb-3">🏅 Achievements</h3>
              <div className="flex flex-wrap gap-2">
                {(userDoc.badges || []).map(b => <BadgeChip key={b} badge={b} />)}
              </div>
            </div>
          )}

          {/* Work Experience */}
          {ratings.length > 0 && (
            <div className="py-5 border-b border-card-border">
              <h3 className="font-heading font-bold text-lg text-text-primary mb-4">💼 Work Experience</h3>
              <div className="space-y-4">
                {ratings.slice(0, 5).map(r => (
                  <div key={r.id} className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-mono font-bold text-accent flex-shrink-0">
                      {r.rating}⭐
                    </div>
                    <div>
                      <div className="font-heading font-semibold text-text-primary">{r.jobTitle}</div>
                      <div className="text-text-muted text-sm font-body">by {r.contractorName}</div>
                      {r.feedback && <p className="text-text-muted text-xs font-body italic mt-1">"{r.feedback}"</p>}
                      {r.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {r.tags.map(t => <span key={t} className="badge-orange">{t}</span>)}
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
            <div className="py-5">
              <h3 className="font-heading font-bold text-lg text-text-primary mb-4">🤝 Endorsements</h3>
              <div className="space-y-3">
                {endorsements.slice(0, 3).map(e => (
                  <div key={e.id} className="p-3 bg-dark-2 rounded-xl border border-card-border">
                    <p className="text-text-primary font-body text-sm italic">"{e.text}"</p>
                    <p className="text-text-muted text-xs font-body mt-1">— {e.contractorName} · {e.skillEndorsed}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
