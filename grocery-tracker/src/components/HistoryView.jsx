import { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, History, RotateCcw, Trash2 } from 'lucide-react';
import { calculateLineTotalPaise, formatINRFromPaise } from '../utils/calculateTotal';

export function HistoryView({ history, onRestoreTrip, onDeleteTrip }) {
  const [expandedId, setExpandedId] = useState(null);

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <History className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          No shopping trips yet
        </h3>
        <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
          When you finish a grocery run, tap &ldquo;Finish shopping&rdquo; to save a snapshot here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {history.map((trip) => {
        const isExpanded = expandedId === trip.id;
        const formattedDate = new Date(trip.date).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        return (
          <article
            key={trip.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {trip.listName}
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    {trip.items.length} {trip.items.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formattedDate}</span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatINRFromPaise(trip.totalSpentPaise)}
                </p>
                <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                  Planned: {formatINRFromPaise(trip.totalPlannedPaise)}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : trip.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              >
                {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                <span>{isExpanded ? 'Hide items' : 'View items'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRestoreTrip(trip)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reuse list</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTrip(trip.id)}
                  aria-label={`Delete trip ${trip.listName}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {isExpanded && (
              <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                {trip.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300"
                  >
                    <span className={item.bought ? 'font-medium' : 'text-slate-400 dark:text-slate-500'}>
                      {item.name} ({item.quantity} × {formatINRFromPaise(item.pricePaise)})
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatINRFromPaise(calculateLineTotalPaise(item))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        );
      })}
    </div>
  );
}
