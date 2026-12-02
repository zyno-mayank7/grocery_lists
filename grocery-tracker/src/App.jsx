import { useEffect, useMemo, useState } from 'react';
import {
  CheckCheck,
  History,
  ListChecks,
  Moon,
  ShoppingCart,
  Sun,
  Trash2,
} from 'lucide-react';
import { AddItemForm } from './components/AddItemForm';
import { ConfirmDialog } from './components/ConfirmDialog';
import { HistoryView } from './components/HistoryView';
import { ItemList } from './components/ItemList';
import { ListSelector } from './components/ListSelector';
import { TotalBar } from './components/TotalBar';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  calculateTotalPaise,
  paiseToRupees,
  rupeesToPaise,
} from './utils/calculateTotal';
import {
  createDefaultList,
  createId,
  isValidHistoryData,
  isValidListsData,
  normalizeCategory,
  normalizeList,
} from './utils/listStorage';

const LISTS_KEY = 'grocery-tracker:lists:v1';
const ACTIVE_LIST_KEY = 'grocery-tracker:active-list:v1';
const HISTORY_KEY = 'grocery-tracker:history:v1';
const THEME_KEY = 'grocery-tracker:theme:v1';

function getInitialDarkMode() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export default function App() {
  const [rawLists, setRawLists] = useLocalStorage(
    LISTS_KEY,
    () => [createDefaultList('Weekly')],
    isValidListsData
  );

  const lists = useMemo(() => {
    const normalized = rawLists.map(normalizeList).filter(Boolean);
    return normalized.length > 0 ? normalized : [createDefaultList('Weekly')];
  }, [rawLists]);

  const [activeListId, setActiveListId] = useLocalStorage(
    ACTIVE_LIST_KEY,
    () => lists[0].id,
    (val) => typeof val === 'string' && val.length > 0
  );

  const [history, setHistory] = useLocalStorage(HISTORY_KEY, [], isValidHistoryData);
  const [darkMode, setDarkMode] = useLocalStorage(
    THEME_KEY,
    getInitialDarkMode,
    (val) => typeof val === 'boolean'
  );

  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'history'
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    if (!statusBanner) return;
    const timer = setTimeout(() => setStatusBanner(''), 3500);
    return () => clearTimeout(timer);
  }, [statusBanner]);

  const activeList = useMemo(
    () => lists.find((list) => list.id === activeListId) || lists[0],
    [lists, activeListId]
  );

  const updateActiveList = (updater) => {
    setRawLists((prev) => {
      const normalized = prev.map(normalizeList).filter(Boolean);
      const safeLists = normalized.length > 0 ? normalized : [createDefaultList('Weekly')];
      const targetId = safeLists.some((l) => l.id === activeList.id)
        ? activeList.id
        : safeLists[0].id;

      return safeLists.map((list) =>
        list.id === targetId
          ? { ...updater(list), updatedAt: new Date().toISOString() }
          : list
      );
    });
  };

  const handleAddItem = ({ name, quantity, pricePaise, category }) => {
    const newItem = {
      id: createId(),
      name,
      quantity,
      pricePaise,
      category: normalizeCategory(category),
      bought: false,
    };
    updateActiveList((list) => ({
      ...list,
      items: [newItem, ...list.items],
    }));
  };

  const handleToggleBought = (itemId) => {
    updateActiveList((list) => ({
      ...list,
      items: list.items.map((item) =>
        item.id === itemId ? { ...item, bought: !item.bought } : item
      ),
    }));
  };

  const handleUpdateItem = (itemId, updates) => {
    updateActiveList((list) => ({
      ...list,
      items: list.items.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    }));
  };

  const handleDeleteItem = (itemId) => {
    updateActiveList((list) => ({
      ...list,
      items: list.items.filter((item) => item.id !== itemId),
    }));
  };

  const handleClearAll = () => {
    updateActiveList((list) => ({
      ...list,
      items: [],
    }));
    setConfirmClearOpen(false);
  };

  const handleBudgetChange = (value) => {
    if (value.trim() === '') {
      updateActiveList((list) => ({ ...list, budgetPaise: null }));
      return;
    }
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) return;
    updateActiveList((list) => ({ ...list, budgetPaise: rupeesToPaise(num) }));
  };

  const handleCreateList = (name) => {
    const created = createDefaultList(name);
    setRawLists((prev) => [...prev, created]);
    setActiveListId(created.id);
    setActiveTab('list');
  };

  const handleRenameList = (listId, newName) => {
    setRawLists((prev) =>
      prev.map((list) =>
        list.id === listId
          ? { ...list, name: newName, updatedAt: new Date().toISOString() }
          : list
      )
    );
  };

  const handleDeleteList = (listId) => {
    if (lists.length <= 1) return;
    const remaining = lists.filter((list) => list.id !== listId);
    setRawLists(remaining);
    if (activeList.id === listId && remaining[0]) {
      setActiveListId(remaining[0].id);
    }
  };

  const totalPlannedPaise = useMemo(
    () => calculateTotalPaise(activeList.items),
    [activeList.items]
  );

  const spentSoFarPaise = useMemo(
    () => calculateTotalPaise(activeList.items, { onlyBought: true }),
    [activeList.items]
  );

  const handleFinishShopping = () => {
    if (activeList.items.length === 0) return;

    const trip = {
      id: createId(),
      listName: activeList.name,
      date: new Date().toISOString(),
      items: activeList.items.map((item) => ({ ...item })),
      totalPlannedPaise,
      totalSpentPaise: spentSoFarPaise,
    };

    setHistory((prev) => [trip, ...prev]);
    setStatusBanner(`Saved "${activeList.name}" trip to History!`);
  };

  const handleRestoreTrip = (trip) => {
    const restoredList = {
      ...createDefaultList(`${trip.listName} (Copy)`),
      items: trip.items.map((item) => ({
        ...item,
        id: createId(),
        bought: false,
      })),
    };
    setRawLists((prev) => [...prev, restoredList]);
    setActiveListId(restoredList.id);
    setActiveTab('list');
    setStatusBanner(`Created "${restoredList.name}" from past trip.`);
  };

  const handleDeleteTrip = (tripId) => {
    setHistory((prev) => prev.filter((trip) => trip.id !== tripId));
  };

  const budgetInputValue =
    typeof activeList.budgetPaise === 'number'
      ? String(paiseToRupees(activeList.budgetPaise))
      : '';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight tracking-tight sm:text-lg">
                Grocery Tracker
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Smart ₹ list &amp; budget
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <nav
              aria-label="Primary views"
              className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-800"
            >
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'list'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'history'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <History className="h-3.5 w-3.5" />
                <span>History</span>
                {history.length > 0 && (
                  <span className="rounded-full bg-emerald-100 px-1.5 py-0.2 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    {history.length}
                  </span>
                )}
              </button>
            </nav>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-4 pb-8">
        {statusBanner && (
          <div
            role="status"
            className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
          >
            <span>{statusBanner}</span>
            {activeTab === 'list' && history.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className="font-semibold underline underline-offset-2"
              >
                View History
              </button>
            )}
          </div>
        )}

        {activeTab === 'list' ? (
          <>
            <ListSelector
              lists={lists}
              activeListId={activeList.id}
              onSelectList={setActiveListId}
              onCreateList={handleCreateList}
              onRenameList={handleRenameList}
              onDeleteList={handleDeleteList}
            />

            <AddItemForm onAddItem={handleAddItem} />

            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="budget-input"
                  className="text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Budget (₹)
                </label>
                <input
                  id="budget-input"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="1"
                  placeholder="Optional"
                  value={budgetInputValue}
                  onChange={(e) => handleBudgetChange(e.target.value)}
                  className="w-28 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFinishShopping}
                  disabled={activeList.items.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>Finish shopping</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  disabled={activeList.items.length === 0}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear all</span>
                </button>
              </div>
            </div>

            <ItemList
              items={activeList.items}
              onToggleBought={handleToggleBought}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
            />
          </>
        ) : (
          <HistoryView
            history={history}
            onRestoreTrip={handleRestoreTrip}
            onDeleteTrip={handleDeleteTrip}
          />
        )}
      </main>

      {activeTab === 'list' && (
        <TotalBar
          totalPlannedPaise={totalPlannedPaise}
          spentSoFarPaise={spentSoFarPaise}
          budgetPaise={activeList.budgetPaise}
        />
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all items?"
        message={`This will remove all ${activeList.items.length} items from "${activeList.name}". This cannot be undone.`}
        confirmLabel="Clear all"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
