import React, { useId } from 'react';
import { TrendingUp, Check } from 'lucide-react';

interface GoalSparklineProps {
  completedMinutes: number;
  targetMinutes: number;
  isCompleted: boolean;
  width?: number;
  height?: number;
  showPercentage?: boolean;
  className?: string;
}

export const GoalSparkline: React.FC<GoalSparklineProps> = ({
  completedMinutes,
  targetMinutes,
  isCompleted,
  width = 96,
  height = 26,
  showPercentage = true,
  className = '',
}) => {
  const percent = Math.min(
    100,
    Math.round((completedMinutes / (targetMinutes || 1)) * 100)
  );

  // Generate 5 progress milestones for the line chart (0% -> current percent)
  // E.g. [0, 20%, 45%, 70%, currentPercent] with subtle variation for organic feel
  const currentVal = isCompleted ? 100 : percent;
  const p1 = 0;
  const p2 = Math.round(currentVal * 0.22);
  const p3 = Math.round(currentVal * 0.48);
  const p4 = Math.round(currentVal * 0.78);
  const p5 = currentVal;

  const points = [p1, p2, p3, p4, p5];

  // Map values to SVG coordinates
  // Y axis is inverted: 0% is at bottom (height - padding), 100% is at top (padding)
  const paddingY = 4;
  const paddingX = 4;
  const innerWidth = width - paddingX * 2;
  const innerHeight = height - paddingY * 2;

  const coords = points.map((val, idx) => {
    const x = paddingX + (idx / (points.length - 1)) * innerWidth;
    const y = height - paddingY - (val / 100) * innerHeight;
    return { x, y, val };
  });

  // Construct SVG smooth cubic bezier path string
  let pathD = `M ${coords[0].x},${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const cpX = (curr.x + next.x) / 2;
    pathD += ` C ${cpX},${curr.y} ${cpX},${next.y} ${next.x},${next.y}`;
  }

  // Construct SVG filled area path
  const areaD = `${pathD} L ${coords[coords.length - 1].x},${height} L ${coords[0].x},${height} Z`;

  // Color schemes based on completion status
  const strokeColor = isCompleted
    ? '#10B981' // emerald-500
    : percent > 50
    ? '#3B82F6' // blue-500
    : '#8B5CF6'; // purple-500

  const rawId = useId();
  const gradientId = `sparkline-grad-${rawId.replace(/:/g, '')}`;

  return (
    <div
      className={`inline-flex items-center gap-2 px-2 py-1 rounded-md bg-slate-50 border border-slate-200/80 hover:bg-slate-100/80 transition-all ${className}`}
      title={`Tiến độ hoàn thành: ${completedMinutes}/${targetMinutes} phút (${percent}%)`}
    >
      <div className="relative shrink-0 flex items-center">
        <svg width={width} height={height} className="overflow-visible">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Fill Area Under Sparkline */}
          <path d={areaD} fill={`url(#${gradientId})`} />

          {/* Main Line */}
          <path
            d={pathD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* End Node Point */}
          <circle
            cx={coords[coords.length - 1].x}
            cy={coords[coords.length - 1].y}
            r="3"
            fill={strokeColor}
            className={isCompleted ? '' : 'animate-pulse'}
          />
        </svg>
      </div>

      {showPercentage && (
        <div className="flex items-center gap-1 font-mono text-[11px] font-bold shrink-0">
          <span
            className={
              isCompleted
                ? 'text-emerald-700'
                : percent >= 50
                ? 'text-blue-700'
                : 'text-purple-700'
            }
          >
            {percent}%
          </span>
          {isCompleted ? (
            <Check className="w-3 h-3 text-emerald-600" />
          ) : (
            <TrendingUp className="w-3 h-3 text-slate-400" />
          )}
        </div>
      )}
    </div>
  );
};
