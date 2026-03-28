import { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useJobs } from '../hooks/useJobs';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';

const SKILLS = ['All', 'Masonry', 'Plastering', 'Plumbing', 'Electrical', 'Carpentry',
  'Welding', 'Painting', 'Tiling', 'Roofing', 'Steel Fixing', 'Finishing'];

export default function JobFeed() {
  const { userDoc } = useAuth();
  const { jobs, loading } = useJobs(userDoc);
  const [skillFilter, setSkillFilter] = useState('All');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return jobs.filter(j => {
      if (skillFilter !== 'All' && j.skillRequired !== skillFilter) return false;
      if (urgentOnly && !j.urgent) return false;
      if (search && !j.title?.toLowerCase().includes(search.toLowerCase()) &&
          !j.location?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [jobs, skillFilter, urgentOnly, search]);

  return (
    <div className="min-h-screen bg-dark">
      <div className="page-container page-header">
        <div className="mb-8">
          <h1 className="section-title">
            Find <span className="gradient-text">Jobs Near You</span>
          </h1>
          <p className="section-subtitle">Real-time job listings sorted by distance and trust match.</p>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              id="job-search"
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="🔍 Search jobs or location..."
              className="input-field flex-1"
            />
            <button
              id="urgent-filter"
              onClick={() => setUrgentOnly(u => !u)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 font-heading font-semibold text-sm transition-all whitespace-nowrap ${
                urgentOnly ? 'border-danger bg-danger/20 text-danger' : 'border-card-border bg-card text-text-muted hover:border-danger/50'
              }`}
            >
              🔥 Urgent Only
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {SKILLS.map(skill => (
              <button
                key={skill}
                id={`filter-${skill.toLowerCase()}`}
                onClick={() => setSkillFilter(skill)}
                className={`px-3 py-1.5 rounded-lg text-xs font-heading font-semibold border transition-all ${
                  skillFilter === skill
                    ? 'border-accent bg-accent/20 text-accent'
                    : 'border-card-border bg-dark-2 text-text-muted hover:border-accent/40'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-text-muted font-body text-sm">
            {loading ? 'Loading...' : `${filtered.length} job${filtered.length !== 1 ? 's' : ''} found`}
          </p>
          {userDoc?.isWorker && (
            <p className="text-text-muted text-xs font-body">📍 Sorted by distance from {userDoc.location || 'your location'}</p>
          )}
        </div>

        {/* Job Cards */}
        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 card">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-heading font-bold text-xl text-text-primary mb-2">No jobs found</h3>
            <p className="text-text-muted font-body">Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(job => (
              <JobCard key={job.id} job={job} userDoc={userDoc} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
