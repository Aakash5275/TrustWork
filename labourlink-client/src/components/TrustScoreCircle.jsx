import { useEffect, useRef } from 'react';
import { getTrustColor, getTrustLabel } from '../utils/trustScore';

/**
 * Animated SVG trust score circle.
 * Color: red(<40) → yellow(40–70) → green(>70)
 */
export default function TrustScoreCircle({ score = 0, size = 140, strokeWidth = 10, showLabel = true }) {
  const circleRef = useRef(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = getTrustColor(score);
  const label = getTrustLabel(score);
  const offset = circumference - (score / 100) * circumference;

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.style.transition = 'none';
      circleRef.current.style.strokeDashoffset = `${circumference}`;
      // Trigger animation after a frame
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (circleRef.current) {
            circleRef.current.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
            circleRef.current.style.strokeDashoffset = `${offset}`;
          }
        });
      });
    }
  }, [score, offset, circumference]);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="rotate-[-90deg]">
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#374151"
            strokeWidth={strokeWidth}
          />
          {/* Animated score arc */}
          <circle
            ref={circleRef}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
          <span
            className="font-mono font-bold leading-none"
            style={{ fontSize: size * 0.22, color }}
          >
            {score}
          </span>
          <span className="text-text-muted text-xs mt-0.5 font-body">/ 100</span>
        </div>
      </div>
      {showLabel && (
        <div className="flex flex-col items-center">
          <span className="text-xs font-heading font-semibold" style={{ color }}>
            {label}
          </span>
          <span className="text-text-muted text-xs">Trust Score</span>
        </div>
      )}
    </div>
  );
}
