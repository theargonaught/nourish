import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { Tracker } from '../../types';

interface Props {
  tracker: Tracker;
  value: number | null;
  rangeLabel: string;
  onEdit: (tracker: Tracker) => void;
  onDelete: (tracker: Tracker) => void;
}

function fmtValue(n: number): string {
  if (n >= 10000) return Math.round(n).toLocaleString();
  if (n >= 100)   return Math.round(n).toLocaleString();
  return (Math.round(n * 10) / 10).toLocaleString();
}

export const TrackerCard: React.FC<Props> = ({
  tracker,
  value,
  rangeLabel,
  onEdit,
  onDelete,
}) => {
  const hasValue = value !== null;
  const hasGoal  = tracker.goal !== null && tracker.goal > 0;
  const pct      = hasGoal && hasValue ? Math.min(1, value! / tracker.goal!) : 0;
  const isOver   = hasGoal && hasValue && value! > tracker.goal!;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-shadow">
      {/* Colour accent bar */}
      <div className="h-1" style={{ backgroundColor: tracker.color }} />

      <div className="p-4">
        {/* Label row + action buttons (visible on hover) */}
        <div className="flex items-start justify-between mb-3 min-h-[1.5rem]">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            {tracker.label}
          </p>
          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(tracker)}
              className="p-1 text-gray-400 hover:text-blue-600 rounded transition-colors"
              title="Edit tracker"
            >
              <Edit2 className="w-3 h-3" />
            </button>
            <button
              onClick={() => onDelete(tracker)}
              className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors"
              title="Remove tracker"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Main value */}
        <div className="mb-1">
          <span
            className="text-3xl font-bold tabular-nums"
            style={{ color: tracker.color }}
          >
            {hasValue ? fmtValue(value!) : '—'}
          </span>
          <span className="text-sm text-gray-400 ml-1">{tracker.unit}</span>
        </div>

        {/* Goal line */}
        {hasGoal && hasValue && (
          <p className="text-xs text-gray-400 mb-2">
            of {fmtValue(tracker.goal!)} {tracker.unit}
          </p>
        )}

        {/* Progress bar */}
        {hasGoal && (
          <div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct * 100}%`,
                  backgroundColor: isOver ? '#ef4444' : tracker.color,
                }}
              />
            </div>
            <p className="text-xs mt-1" style={{ color: isOver ? '#ef4444' : '#9ca3af' }}>
              {Math.round(pct * 100)}%{isOver ? ' — over goal' : ''}
            </p>
          </div>
        )}

        {!hasGoal && (
          <p className="text-xs text-gray-300 mt-1">
            {tracker.aggregation === 'latest' ? `Latest · ${rangeLabel}` : `${rangeLabel} total`}
          </p>
        )}
      </div>
    </div>
  );
};
