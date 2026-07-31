import React from 'react';
import { Log } from '../../types';

interface Props {
  logs: Log[];
  unit: 'lbs' | 'kg';
}

// SVG viewport constants
const VW = 580;
const VH = 190;
const ML = 48; // left margin (y-axis labels)
const MR = 16;
const MT = 12;
const MB = 36; // bottom margin (x-axis labels)
const CW = VW - ML - MR; // chart width
const CH = VH - MT - MB; // chart height

export const WeightChart: React.FC<Props> = ({ logs, unit }) => {
  // ── Data prep ──────────────────────────────────────────────────────────────

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 29);
  cutoff.setHours(0, 0, 0, 0);

  const weightLogs = logs
    .filter((l) => l.type === 'weight' && new Date(l.timestamp.seconds * 1000) >= cutoff)
    .sort((a, b) => a.timestamp.seconds - b.timestamp.seconds);

  // One point per day — latest reading wins
  const byDay = new Map<string, (typeof weightLogs)[0]>();
  for (const log of weightLogs) {
    const d = new Date(log.timestamp.seconds * 1000);
    byDay.set(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, log);
  }
  const pts = [...byDay.values()].sort((a, b) => a.timestamp.seconds - b.timestamp.seconds);

  if (pts.length < 2) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
        Log weight on at least 2 days to see a trend.
      </div>
    );
  }

  // ── Scale ──────────────────────────────────────────────────────────────────

  const vals = pts.map((p) => (unit === 'lbs' ? p.weight_lbs! : p.weight_kg!));
  const vMin = Math.min(...vals);
  const vMax = Math.max(...vals);
  const pad = (vMax - vMin || 1) * 0.15;
  const yMin = vMin - pad;
  const yMax = vMax + pad;
  const yRange = yMax - yMin;

  const toX = (i: number) =>
    ML + (pts.length === 1 ? CW / 2 : (i / (pts.length - 1)) * CW);
  const toY = (v: number) => MT + CH * (1 - (v - yMin) / yRange);

  // ── SVG elements ───────────────────────────────────────────────────────────

  const polylinePoints = pts
    .map((p, i) => `${toX(i)},${toY(unit === 'lbs' ? p.weight_lbs! : p.weight_kg!)}`)
    .join(' ');

  const fillPoints = [
    `${toX(0)},${MT + CH}`,
    polylinePoints,
    `${toX(pts.length - 1)},${MT + CH}`,
  ].join(' ');

  // Y grid — 4 evenly-spaced values
  const yGridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const v = yMin + t * yRange;
    return { y: toY(v), label: v.toFixed(1) };
  });

  // X labels — at most 5, always include first & last
  const maxLabels = 5;
  const step = Math.max(1, Math.ceil(pts.length / maxLabels));
  const xLabelIdxs = new Set<number>([0, pts.length - 1]);
  for (let i = step; i < pts.length - 1; i += step) xLabelIdxs.add(i);

  return (
    <svg
      viewBox={`0 0 ${VW} ${VH}`}
      className="w-full"
      style={{ height: VH }}
      aria-label="Weight trend chart"
    >
      {/* Y grid lines */}
      {yGridLines.map((gl, i) => (
        <g key={i}>
          <line
            x1={ML} y1={gl.y} x2={VW - MR} y2={gl.y}
            stroke="#f3f4f6" strokeWidth="1"
          />
          <text
            x={ML - 5} y={gl.y + 4}
            textAnchor="end" fontSize="10" fill="#9ca3af"
          >
            {gl.label}
          </text>
        </g>
      ))}

      {/* Baseline */}
      <line
        x1={ML} y1={MT + CH} x2={VW - MR} y2={MT + CH}
        stroke="#e5e7eb" strokeWidth="1"
      />

      {/* Shaded area */}
      <polygon points={fillPoints} fill="#dbeafe" opacity="0.5" />

      {/* Line */}
      <polyline
        points={polylinePoints}
        fill="none"
        stroke="#2563eb"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Data points */}
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={toX(i)}
          cy={toY(unit === 'lbs' ? p.weight_lbs! : p.weight_kg!)}
          r="3.5"
          fill="white"
          stroke="#2563eb"
          strokeWidth="2"
        />
      ))}

      {/* X-axis labels */}
      {pts.map((p, i) => {
        if (!xLabelIdxs.has(i)) return null;
        const d = new Date(p.timestamp.seconds * 1000);
        const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return (
          <text
            key={i}
            x={toX(i)}
            y={VH - 4}
            textAnchor="middle"
            fontSize="10"
            fill="#9ca3af"
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
};
