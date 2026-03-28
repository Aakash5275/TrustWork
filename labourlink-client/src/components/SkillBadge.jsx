import { getSkillIcon } from '../utils/trustScore';

/**
 * Individual skill badge pill
 */
export default function SkillBadge({ skill, size = 'md', removable = false, onRemove }) {
  const icon = getSkillIcon(skill);

  const sizeMap = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-3 py-1',
    lg: 'text-sm px-4 py-1.5',
  };

  return (
    <span className={`skill-badge ${sizeMap[size]}`}>
      <span>{icon}</span>
      <span>{skill}</span>
      {removable && (
        <button
          onClick={() => onRemove?.(skill)}
          className="ml-1 text-text-muted hover:text-danger transition-colors"
        >
          ×
        </button>
      )}
    </span>
  );
}

/**
 * Skill selector — shows list to pick from
 */
export const ALL_SKILLS = [
  'Plumbing', 'Electrical', 'Carpentry', 'Masonry', 'Painting',
  'Tiling', 'Welding', 'Roofing', 'Excavation', 'Concrete',
  'Plastering', 'Interior Design', 'Landscaping', 'AC & HVAC', 'Flooring',
];

export function SkillSelector({ selected = [], onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ALL_SKILLS.map(skill => {
        const isSelected = selected.includes(skill);
        const icon = getSkillIcon(skill);
        return (
          <button
            key={skill}
            onClick={() => onToggle(skill)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-heading font-semibold border transition-all duration-200 ${
              isSelected
                ? 'bg-accent/20 border-accent text-accent'
                : 'bg-dark-2 border-card-border text-text-muted hover:border-accent/50 hover:text-text-primary'
            }`}
          >
            <span>{icon}</span>
            <span>{skill}</span>
          </button>
        );
      })}
    </div>
  );
}
