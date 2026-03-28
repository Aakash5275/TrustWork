import { BADGE_CONFIG } from '../utils/trustScore';

/**
 * Badge chip pill component.
 * Automatically picks color from badge config.
 */
export default function BadgeChip({ badge, size = 'md' }) {
  const config = BADGE_CONFIG[badge] || { emoji: '🏅', color: 'gray', label: badge };

  const colorMap = {
    gold: 'badge-gold',
    orange: 'badge-orange',
    blue: 'badge-blue',
    green: 'badge-green',
    gray: 'badge-gray',
  };

  const sizeMap = {
    sm: 'text-xs px-2 py-1',
    md: 'text-xs px-3 py-1.5',
    lg: 'text-sm px-4 py-2',
  };

  const colorClass = colorMap[config.color] || 'badge-gray';

  return (
    <span className={`${colorClass} ${sizeMap[size]} inline-flex items-center gap-1.5 rounded-full font-heading font-semibold border whitespace-nowrap`}>
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </span>
  );
}

/**
 * Row of badge chips
 */
export function BadgeRow({ badges = [], max = 5 }) {
  const visible = badges.slice(0, max);
  const extra = badges.length - visible.length;

  return (
    <div className="flex flex-wrap gap-2">
      {visible.map(badge => (
        <BadgeChip key={badge} badge={badge} />
      ))}
      {extra > 0 && (
        <span className="badge-gray text-xs px-3 py-1.5 rounded-full font-heading font-semibold border whitespace-nowrap">
          +{extra} more
        </span>
      )}
    </div>
  );
}
