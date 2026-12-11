export interface DateRange {
  /** Inclusive, start-of-day. */
  start: Date;
  /** Inclusive, end-of-day. */
  end: Date;
  label: string;
}

export type DateRangePreset = 'today' | '7d' | '30d' | 'month' | 'all';

function startOfDay(d: Date): Date {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

function endOfDay(d: Date): Date {
  const r = new Date(d);
  r.setHours(23, 59, 59, 999);
  return r;
}

export function rangeForPreset(preset: DateRangePreset): DateRange {
  const today = new Date();
  switch (preset) {
    case 'today':
      return { start: startOfDay(today), end: endOfDay(today), label: 'Today' };
    case '7d': {
      const start = new Date(today);
      start.setDate(start.getDate() - 6);
      return { start: startOfDay(start), end: endOfDay(today), label: 'Last 7 Days' };
    }
    case '30d': {
      const start = new Date(today);
      start.setDate(start.getDate() - 29);
      return { start: startOfDay(start), end: endOfDay(today), label: 'Last 30 Days' };
    }
    case 'month': {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { start: startOfDay(start), end: endOfDay(end), label: 'This Month' };
    }
    case 'all':
      return { start: new Date(0), end: endOfDay(today), label: 'All Time' };
  }
}
