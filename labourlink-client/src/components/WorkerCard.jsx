import { Link } from 'react-router-dom';
import TrustScoreCircle from './TrustScoreCircle';
import { BadgeRow } from './BadgeChip';
import SkillBadge from './SkillBadge';
import { getTrustColor } from '../utils/trustScore';
import { formatDistance } from '../utils/distance';
// Inline icons
const MapPinIcon = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>;

export default function WorkerCard({ worker, matchScore, distanceKm, onHire, showHire = false }) {
  const color = getTrustColor(worker.trustScore || 0);

  return (
    <div className="card hover:border-accent/30 transition-all duration-300">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          {worker.profilePhotoURL ? (
            <img
              src={worker.profilePhotoURL}
              alt={worker.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-card-border"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-accent/20 border-2 border-accent/30 flex items-center justify-center text-accent font-heading font-bold text-xl">
              {worker.name?.[0] || '?'}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-heading font-bold text-text-primary text-base leading-tight truncate">
                {worker.name}
              </h3>
              {worker.location && (
                <span className="flex items-center gap-1 text-xs text-text-muted mt-0.5">
                  <MapPinIcon />
                  {worker.location}
                  {distanceKm !== null && distanceKm !== undefined && (
                    <span className="text-accent ml-1">· {formatDistance(distanceKm)}</span>
                  )}
                </span>
              )}
            </div>

            {/* Trust Score */}
            <TrustScoreCircle score={worker.trustScore || 0} size={56} strokeWidth={5} showLabel={false} />
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-4 mt-2">
            <span className="flex items-center gap-1 text-xs text-text-muted">
              💼
              <span className="font-mono font-semibold text-text-primary">{worker.jobsCompleted || 0}</span> jobs
            </span>
            <span className="flex items-center gap-1 text-xs text-text-muted">
              ⭐
              <span className="font-mono font-semibold text-text-primary">{worker.avgRating?.toFixed(1) || '0.0'}</span>
            </span>
          </div>

          {/* Match Score */}
          {matchScore !== undefined && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-text-muted font-body">Match Score</span>
                <span className="text-xs font-mono font-bold" style={{ color }}>
                  {matchScore}%
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${matchScore}%`, backgroundColor: color }}
                />
              </div>
            </div>
          )}

          {/* Skills */}
          {worker.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {worker.skills.slice(0, 4).map(skill => (
                <SkillBadge key={skill} skill={skill} size="sm" />
              ))}
              {worker.skills.length > 4 && (
                <span className="skill-badge text-xs">+{worker.skills.length - 4}</span>
              )}
            </div>
          )}

          {/* Badges */}
          {worker.badges?.length > 0 && (
            <div className="mt-3">
              <BadgeRow badges={worker.badges} max={3} />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 mt-4">
            <Link
              to={`/profile/${worker.uid}`}
              className="btn-ghost text-xs px-3 py-2 flex-1"
            >
              View Profile
            </Link>
            {showHire && (
              <button
                onClick={() => onHire?.(worker)}
                className="btn-primary text-xs px-4 py-2 flex-1"
              >
                Hire ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
