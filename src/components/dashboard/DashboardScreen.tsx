import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { Tracker } from '../../types';
import { useLog, isSameDay } from '../../hooks/useLog';
import { useTrackers, computeTrackerValue } from '../../hooks/useTrackers';
import { useAppStore } from '../../stores/appStore';
import { TrackerCard } from './TrackerCard';
import { WeightChart } from './WeightChart';
import { TrackerForm } from './TrackerForm';

// ─── View state ────────────────────────────────────────────────────────────────

type View =
  | { type: 'dashboard' }
  | { type: 'add' }
  | { type: 'edit'; tracker: Tracker };

// ─── Component ─────────────────────────────────────────────────────────────────

export const DashboardScreen: React.FC = () => {
  const { weightUnit } = useAppStore();
  const { logs, isLoading: logsLoading } = useLog();
  const {
    trackers,
    isLoading: trackersLoading,
    seedDefaults,
    addTracker,
    updateTracker,
    deleteTracker,
  } = useTrackers();

  const [view, setView] = useState<View>({ type: 'dashboard' });

  // ── Seed default trackers exactly once (first visit) ──────────────────────
  const seededRef = useRef(false);
  useEffect(() => {
    if (!trackersLoading && trackers.length === 0 && !seededRef.current) {
      seededRef.current = true;
      seedDefaults();
    }
  }, [trackersLoading, trackers.length, seedDefaults]);

  // ── Today's logs for sum-type trackers ────────────────────────────────────
  const todayLogs = useMemo(
    () =>
      logs.filter((l) =>
        isSameDay(new Date(l.timestamp.seconds * 1000), new Date()),
      ),
    [logs],
  );

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleDelete = async (tracker: Tracker) => {
    if (confirm(`Remove "${tracker.label}" tracker?`)) {
      await deleteTracker(tracker.id);
    }
  };

  // ── Loading ───────────────────────────────────────────────────────────────

  if (logsLoading || trackersLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-2" />
        <p className="text-gray-600">Loading dashboard…</p>
      </div>
    );
  }

  // ── Forms ─────────────────────────────────────────────────────────────────

  if (view.type === 'add') {
    return (
      <TrackerForm
        nextSortOrder={trackers.length}
        onSave={async (data) => {
          await addTracker(data);
          setView({ type: 'dashboard' });
        }}
        onCancel={() => setView({ type: 'dashboard' })}
      />
    );
  }

  if (view.type === 'edit') {
    return (
      <TrackerForm
        tracker={view.tracker}
        nextSortOrder={trackers.length}
        onSave={async (data) => {
          await updateTracker(view.tracker.id, data);
          setView({ type: 'dashboard' });
        }}
        onCancel={() => setView({ type: 'dashboard' })}
      />
    );
  }

  // ── Dashboard ─────────────────────────────────────────────────────────────

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">{today}</p>
        </div>
        <button
          onClick={() => setView({ type: 'add' })}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Tracker
        </button>
      </div>

      {/* Tracker grid */}
      {trackers.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <p className="text-gray-400 mb-3">No trackers configured.</p>
          <button
            onClick={() => setView({ type: 'add' })}
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            Add your first tracker →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {trackers.map((tracker) => (
            <TrackerCard
              key={tracker.id}
              tracker={tracker}
              value={computeTrackerValue(tracker, todayLogs, logs)}
              onEdit={(t) => setView({ type: 'edit', tracker: t })}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Weight trend chart */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Weight Trend</h2>
          <span className="text-sm text-gray-400">Last 30 days · {weightUnit}</span>
        </div>
        <WeightChart logs={logs} unit={weightUnit} />
      </div>
    </div>
  );
};
