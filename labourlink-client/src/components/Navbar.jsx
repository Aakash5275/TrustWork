import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { signOut } from '../firebase/auth';
import { useAuth } from '../context/AuthContext';

// Inline SVG icons
const BellIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>;
const MenuIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
const XIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const LogOutIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;

const workerLinks = [
  { to: '/worker', label: 'Dashboard', icon: '📊' },
  { to: '/jobs', label: 'Find Jobs', icon: '🔍' },
  { to: '/worker/history', label: 'My History', icon: '📅' },
  { to: '/worker/earnings', label: 'Earnings', icon: '💰' },
  { to: '/worker/resume', label: 'My Resume', icon: '📄' },
  { to: '/worker/endorsements', label: 'Endorsements', icon: '🤝' },
];
const contractorLinks = [
  { to: '/contractor', label: 'Dashboard', icon: '🏗️' },
  { to: '/post-job', label: 'Post Job', icon: '➕' },
  { to: '/contractor/workforce', label: 'My Workers', icon: '👷' },
  { to: '/contractor/analytics', label: 'Analytics', icon: '📊' },
];

export default function Navbar() {
  const { currentUser, userDoc, isWorker, isContractor } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    setMobileOpen(false);
  };

  const links = isWorker ? workerLinks : isContractor ? contractorLinks : [];
  const isActive = (path) => location.pathname === path;

  // Hide navbar on public pages that don't need it
  if (!currentUser && location.pathname === '/') return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-dark-2/90 backdrop-blur-md border-b border-card-border">
      <div className="page-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center font-heading font-black text-white text-sm">
              LL
            </div>
            <span className="font-heading font-bold text-xl text-text-primary group-hover:text-accent transition-colors">
              LabourLink
            </span>
          </Link>

          {/* Desktop Links */}
          {currentUser && (
            <div className="hidden md:flex items-center gap-1">
              {links.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-body font-medium transition-all duration-200 ${
                    isActive(link.to)
                      ? 'bg-accent/20 text-accent'
                      : 'text-text-muted hover:text-text-primary hover:bg-card'
                  }`}
                >
                  <span className="text-base leading-none">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <>
                {/* Notifications bell */}
                <Link
                  to="/notifications"
                  id="nav-notifications"
                  className="relative p-2 text-text-muted hover:text-accent rounded-lg hover:bg-card transition-colors"
                >
                  <BellIcon />
                </Link>

                {/* Avatar */}
                <Link
                  to={isWorker ? `/profile/${currentUser.uid}` : '/contractor'}
                  className="flex items-center gap-2"
                >
                  {userDoc?.photoURL ? (
                    <img
                      src={userDoc.photoURL}
                      alt="Profile"
                      className="w-8 h-8 rounded-full object-cover border-2 border-card-border hover:border-accent transition-colors"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-accent/20 border-2 border-accent/50 flex items-center justify-center text-accent font-heading font-bold text-sm">
                      {userDoc?.name?.[0] || currentUser.email?.[0] || '?'}
                    </div>
                  )}
                </Link>

                {/* Sign out */}
                <button
                  id="nav-signout"
                  onClick={handleSignOut}
                  className="hidden md:flex items-center gap-1.5 px-3 py-2 text-text-muted hover:text-danger rounded-lg hover:bg-danger/10 transition-all text-sm font-body"
                >
                  <LogOutIcon />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary text-sm px-4 py-2">
                Get Started
              </Link>
            )}

            {/* Mobile menu toggle */}
            {currentUser && (
              <button
                id="nav-mobile-toggle"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 text-text-muted hover:text-text-primary"
              >
                {mobileOpen ? <XIcon /> : <MenuIcon />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && currentUser && (
        <div className="md:hidden bg-dark-2 border-t border-card-border">
          <div className="page-container py-4 flex flex-col gap-1">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-body font-medium transition-all ${
                  isActive(link.to)
                    ? 'bg-accent/20 text-accent'
                    : 'text-text-muted hover:text-text-primary hover:bg-card'
                }`}
              >
                <span className="text-lg">{link.icon}</span>
                {link.label}
              </Link>
            ))}
            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-danger hover:bg-danger/10 font-body font-medium transition-all mt-2 border-t border-card-border pt-4"
            >
              <LogOutIcon />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
