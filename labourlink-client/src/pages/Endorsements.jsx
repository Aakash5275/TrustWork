import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getWorkerEndorsements, createNotification } from '../firebase/firestore';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Endorsements() {
  const { currentUser, userDoc } = useAuth();
  const [endorsements, setEndorsements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [contractorId, setContractorId] = useState('');
  const [reqMsg, setReqMsg] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    getWorkerEndorsements(currentUser.uid)
      .then(e => { setEndorsements(e); setLoading(false); });
  }, [currentUser?.uid]);

  const handleRequestEndorsement = async (e) => {
    e.preventDefault();
    setRequesting(true);
    try {
      await createNotification(contractorId, {
        type: 'endorsement_request',
        message: `${userDoc?.name} is requesting an endorsement from you. View their profile to endorse them.`,
        link: `/profile/${currentUser.uid}`,
      });
      setReqMsg('✅ Request sent! The contractor will be notified.');
      setContractorId('');
    } catch {
      setReqMsg('❌ Failed to send request. Check contractor ID.');
    } finally {
      setRequesting(false);
    }
  };

  const copyLink = (id) => {
    const url = `${window.location.origin}/profile/${currentUser.uid}#endorsement-${id}`;
    navigator.clipboard.writeText(url);
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header max-w-3xl">
        <Link to="/worker" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-heading text-sm mb-6 transition-colors">
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="section-title">🤝 <span className="gradient-text">Endorsements</span></h1>
          <p className="section-subtitle">Endorsements from contractors boost your trust score.</p>
        </div>

        {/* Request Endorsement */}
        <div className="card mb-6 border-trust/30 bg-trust/5">
          <h2 className="font-heading font-semibold text-text-primary mb-4">Request an Endorsement</h2>
          <form onSubmit={handleRequestEndorsement} className="flex gap-3">
            <input
              id="endorsement-contractor-id"
              type="text"
              value={contractorId}
              onChange={e => setContractorId(e.target.value)}
              placeholder="Enter Contractor's User ID..."
              className="input-field flex-1"
              required
            />
            <button id="request-endorsement-btn" type="submit" className="btn-trust py-2 px-4 text-sm whitespace-nowrap" disabled={requesting}>
              {requesting ? '⏳...' : '📨 Request'}
            </button>
          </form>
          {reqMsg && <p className="text-sm font-body mt-3 text-text-muted">{reqMsg}</p>}
          <p className="text-text-muted text-xs font-body mt-2">
            💡 Ask the contractor for their User ID, or share your profile link so they can endorse you.
          </p>
        </div>

        {/* Endorsements List */}
        {endorsements.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">🤝</div>
            <p className="font-heading font-bold text-xl text-text-primary mb-2">No endorsements yet</p>
            <p className="text-text-muted font-body">Complete jobs and ask contractors to endorse your skills.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="font-heading font-semibold text-text-primary">Your Endorsements ({endorsements.length})</h2>
            {endorsements.map(e => (
              <div id={`endorsement-${e.id}`} key={e.id} className="card hover:border-accent/40 transition-colors">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-trust/20 border-2 border-trust/40 flex items-center justify-center text-2xl flex-shrink-0">🏗️</div>
                    <div>
                      <div className="font-heading font-bold text-text-primary">{e.contractorName}</div>
                      <div className="badge-orange mt-1">{e.skillEndorsed}</div>
                      {e.text && <p className="text-text-muted font-body text-sm italic mt-2">"{e.text}"</p>}
                      <p className="text-text-muted text-xs font-body mt-2">
                        {e.createdAt?.toDate?.()?.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) || ''}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => copyLink(e.id)}
                    className="text-xs text-trust font-heading hover:underline flex-shrink-0"
                  >
                    🔗 Share
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
