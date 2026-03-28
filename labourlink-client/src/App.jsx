import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LoadingSpinner from './components/LoadingSpinner';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import WorkerDashboard from './pages/WorkerDashboard';
import ContractorDashboard from './pages/ContractorDashboard';
import JobFeed from './pages/JobFeed';
import JobDetail from './pages/JobDetail';
import PostJob from './pages/PostJob';
import ApplicantsList from './pages/ApplicantsList';
import RateWorker from './pages/RateWorker';
import WorkerProfile from './pages/WorkerProfile';
import WorkerHistory from './pages/WorkerHistory';
import WorkerResume from './pages/WorkerResume';
import WorkerEarnings from './pages/WorkerEarnings';
import ContractorWorkforceHistory from './pages/ContractorWorkforceHistory';
import ContractorAnalytics from './pages/ContractorAnalytics';
import Notifications from './pages/Notifications';
import Endorsements from './pages/Endorsements';
import PublicResume from './pages/PublicResume';

function PrivateRoute({ children }) {
  const { currentUser, loading, isNewUser } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (isNewUser) return <Navigate to="/onboarding" replace />;
  return children;
}

function WorkerRoute({ children }) {
  const { currentUser, loading, isWorker, isNewUser } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (isNewUser) return <Navigate to="/onboarding" replace />;
  if (!isWorker) return <Navigate to="/contractor" replace />;
  return children;
}

function ContractorRoute({ children }) {
  const { currentUser, loading, isContractor, isNewUser } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (isNewUser) return <Navigate to="/onboarding" replace />;
  if (!isContractor) return <Navigate to="/worker" replace />;
  return children;
}

function AppRoutes() {
  const { currentUser, loading, isNewUser, isWorker } = useAuth();

  if (loading) return <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>;

  return (
    <>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={
          currentUser && !isNewUser
            ? <Navigate to={isWorker ? '/worker' : '/contractor'} replace />
            : <Login />
        } />
        <Route path="/onboarding" element={
          currentUser ? <Onboarding /> : <Navigate to="/login" replace />
        } />
        <Route path="/resume/:workerId" element={<PublicResume />} />

        {/* Worker routes */}
        <Route path="/worker" element={<WorkerRoute><WorkerDashboard /></WorkerRoute>} />
        <Route path="/worker/history" element={<WorkerRoute><WorkerHistory /></WorkerRoute>} />
        <Route path="/worker/resume" element={<WorkerRoute><WorkerResume /></WorkerRoute>} />
        <Route path="/worker/earnings" element={<WorkerRoute><WorkerEarnings /></WorkerRoute>} />
        <Route path="/worker/endorsements" element={<WorkerRoute><Endorsements /></WorkerRoute>} />

        {/* Contractor routes */}
        <Route path="/contractor" element={<ContractorRoute><ContractorDashboard /></ContractorRoute>} />
        <Route path="/contractor/workforce" element={<ContractorRoute><ContractorWorkforceHistory /></ContractorRoute>} />
        <Route path="/contractor/analytics" element={<ContractorRoute><ContractorAnalytics /></ContractorRoute>} />
        <Route path="/post-job" element={<ContractorRoute><PostJob /></ContractorRoute>} />

        {/* Shared routes */}
        <Route path="/jobs" element={<PrivateRoute><JobFeed /></PrivateRoute>} />
        <Route path="/jobs/:jobId" element={<PrivateRoute><JobDetail /></PrivateRoute>} />
        <Route path="/jobs/:jobId/applicants" element={<ContractorRoute><ApplicantsList /></ContractorRoute>} />
        <Route path="/rate/:jobId" element={<ContractorRoute><RateWorker /></ContractorRoute>} />
        <Route path="/profile/:workerId" element={<PrivateRoute><WorkerProfile /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
