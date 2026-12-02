import { AlertCircle } from 'lucide-react';
import { formatINRFromPaise } from '../utils/calculateTotal';

export function TotalBar({ totalPlannedPaise, spentSoFarPaise, budgetPaise }) {
  const hasBudget = typeof budgetPaise === 'number' && budgetPaise > 0;
  const overBudgetPaise = hasBudget ? totalPlannedPaise - budgetPaise : 0;
  const isOverBudget = hasBudget && overBudgetPaise > 0;

  return (
    <div
      className={`sticky bottom-0 z-20 border-t px-4 py-3 shadow-lg backdrop-blur-md transition-colors ${
        isOverBudget
          ? 'border-red-700 bg-red-600 text-white dark:border-red-800 dark:bg-red-700'
          : 'border-slate-200 bg-white/95 text-slate-900 dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100'
      }`}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-1.5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p
              className={`text-[11px] font-medium uppercase tracking-wider ${
                isOverBudget ? 'text-red-100' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Total planned
            </p>
            <p className="text-xl font-bold tabular-nums sm:text-2xl">
              {formatINRFromPaise(totalPlannedPaise)}
            </p>
          </div>

          <div className="text-right">
            <p
              className={`text-[11px] font-medium uppercase tracking-wider ${
                isOverBudget ? 'text-red-100' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Spent so far
            </p>
            <p
              className={`text-lg font-semibold tabular-nums sm:text-xl ${
                isOverBudget ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {formatINRFromPaise(spentSoFarPaise)}
            </p>
          </div>
        </div>

        {hasBudget && (
          <div
            role={isOverBudget ? 'alert' : undefined}
            className={`flex items-center justify-between rounded-lg px-2.5 py-1 text-xs font-medium ${
              isOverBudget
                ? 'bg-red-800/60 text-white'
                : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {isOverBudget && <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
              {isOverBudget
                ? `Over budget by ${formatINRFromPaise(overBudgetPaise)}`
                : `Within budget (${formatINRFromPaise(budgetPaise - totalPlannedPaise)} left)`}
            </span>
            <span className="tabular-nums opacity-85">
              Budget: {formatINRFromPaise(budgetPaise)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
