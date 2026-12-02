import { useState } from 'react';
import { Check, FolderPlus, Pencil, Trash2, X } from 'lucide-react';

export function ListSelector({
  lists,
  activeListId,
  onSelectList,
  onCreateList,
  onRenameList,
  onDeleteList,
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    onCreateList(trimmed);
    setNewListName('');
    setIsCreating(false);
  };

  const startRename = (list) => {
    setRenamingId(list.id);
    setRenameValue(list.name);
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    const trimmed = renameValue.trim();
    if (trimmed && renamingId) {
      onRenameList(renamingId, trimmed);
    }
    setRenamingId(null);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {lists.map((list) => {
          const isActive = list.id === activeListId;
          if (renamingId === list.id) {
            return (
              <form key={list.id} onSubmit={handleRenameSubmit} className="flex items-center gap-1">
                <input
                  type="text"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setRenamingId(null);
                  }}
                  aria-label="Rename list"
                  autoFocus
                  className="w-28 rounded-xl border border-emerald-500 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:outline-none dark:bg-slate-800 dark:text-slate-100"
                />
                <button
                  type="submit"
                  aria-label="Save list name"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRenamingId(null)}
                  aria-label="Cancel rename"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            );
          }

          return (
            <div
              key={list.id}
              className={`inline-flex items-center rounded-xl border text-xs font-medium transition ${
                isActive
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs dark:border-emerald-500 dark:bg-emerald-500'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectList(list.id)}
                className="px-3 py-1.5 focus:outline-none"
              >
                {list.name}
                <span
                  className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {list.items.length}
                </span>
              </button>

              {isActive && (
                <div className="flex items-center border-l border-white/20 pr-1">
                  <button
                    type="button"
                    onClick={() => startRename(list)}
                    aria-label={`Rename ${list.name}`}
                    className="p-1.5 text-white/80 transition hover:text-white"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  {lists.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteList(list.id)}
                      aria-label={`Delete ${list.name}`}
                      className="p-1.5 text-white/80 transition hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isCreating ? (
          <form onSubmit={handleCreate} className="flex items-center gap-1">
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsCreating(false);
                  setNewListName('');
                }
              }}
              placeholder="List name..."
              aria-label="New list name"
              autoFocus
              className="w-28 rounded-xl border border-emerald-500 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none dark:bg-slate-800 dark:text-slate-100"
            />
            <button
              type="submit"
              aria-label="Create list"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setNewListName('');
              }}
              aria-label="Cancel new list"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span>New list</span>
          </button>
        )}
      </div>
    </div>
  );
}
