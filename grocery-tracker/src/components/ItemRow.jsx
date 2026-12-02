import { useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_STYLES } from '../constants/categories';
import {
  calculateLineTotalPaise,
  formatINRFromPaise,
  paiseToRupees,
  rupeesToPaise,
} from '../utils/calculateTotal';

export function ItemRow({ item, onToggleBought, onUpdate, onDelete, showCategoryBadge = false }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editQty, setEditQty] = useState(String(item.quantity));
  const [editPrice, setEditPrice] = useState(String(paiseToRupees(item.pricePaise)));
  const [editCategory, setEditCategory] = useState(item.category);
  const [editError, setEditError] = useState('');

  const lineTotalPaise = calculateLineTotalPaise(item);
  const categoryStyle = CATEGORY_STYLES[item.category] || CATEGORY_STYLES.Other;

  const startEditing = () => {
    setEditName(item.name);
    setEditQty(String(item.quantity));
    setEditPrice(String(paiseToRupees(item.pricePaise)));
    setEditCategory(item.category);
    setEditError('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError('');
  };

  const saveEdit = () => {
    const trimmedName = editName.trim();
    if (!trimmedName) {
      setEditError('Name cannot be empty.');
      return;
    }

    const parsedQty = Number(editQty);
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      setEditError('Quantity must be > 0.');
      return;
    }

    const parsedPrice = editPrice.trim() === '' ? 0 : Number(editPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setEditError('Price cannot be negative.');
      return;
    }

    onUpdate(item.id, {
      name: trimmedName,
      quantity: parsedQty,
      pricePaise: rupeesToPaise(parsedPrice),
      category: editCategory,
    });
    setIsEditing(false);
    setEditError('');
  };

  const handleEditKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditing();
    }
  };

  if (isEditing) {
    return (
      <li className="rounded-xl border border-emerald-300 bg-emerald-50/40 p-3 dark:border-emerald-800 dark:bg-emerald-950/20">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onKeyDown={handleEditKeyDown}
            aria-label="Edit item name"
            autoFocus
            className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            type="number"
            inputMode="decimal"
            min="0.001"
            step="any"
            value={editQty}
            onChange={(e) => setEditQty(e.target.value)}
            onKeyDown={handleEditKeyDown}
            aria-label="Edit quantity"
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={editPrice}
            onChange={(e) => setEditPrice(e.target.value)}
            onKeyDown={handleEditKeyDown}
            aria-label="Edit unit price"
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <select
            value={editCategory}
            onChange={(e) => setEditCategory(e.target.value)}
            onKeyDown={handleEditKeyDown}
            aria-label="Edit category"
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="flex items-center justify-end gap-1.5 sm:col-span-2">
            <button
              type="button"
              onClick={saveEdit}
              aria-label="Save changes"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-700"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={cancelEditing}
              aria-label="Cancel editing"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        {editError && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
            {editError}
          </p>
        )}
      </li>
    );
  }

  return (
    <li
      className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
        item.bought
          ? 'border-slate-200/70 bg-slate-50/70 dark:border-slate-800/70 dark:bg-slate-900/40'
          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
      }`}
    >
      <label className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center">
        <input
          type="checkbox"
          checked={item.bought}
          onChange={() => onToggleBought(item.id)}
          aria-label={`Mark ${item.name} as ${item.bought ? 'not bought' : 'bought'}`}
          className="peer sr-only"
        />
        <span className="flex h-5 w-5 items-center justify-center rounded-md border-2 border-slate-300 bg-white transition peer-checked:border-emerald-600 peer-checked:bg-emerald-600 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500 dark:border-slate-600 dark:bg-slate-800 dark:peer-checked:border-emerald-500 dark:peer-checked:bg-emerald-500">
          {item.bought && <Check className="h-3.5 w-3.5 stroke-[3] text-white" />}
        </span>
      </label>

      <button
        type="button"
        onClick={startEditing}
        className="min-w-0 flex-1 text-left focus:outline-none"
        title="Tap to edit item"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`truncate text-sm font-medium ${
              item.bought
                ? 'text-slate-400 line-through dark:text-slate-500'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {item.name}
          </span>
          {showCategoryBadge && (
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${categoryStyle.badge}`}
            >
              {item.category}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {item.quantity} × {formatINRFromPaise(item.pricePaise)}
        </p>
      </button>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <span
          className={`text-sm font-semibold tabular-nums ${
            item.bought
              ? 'text-slate-400 line-through dark:text-slate-500'
              : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {formatINRFromPaise(lineTotalPaise)}
        </span>

        <button
          type="button"
          onClick={startEditing}
          aria-label={`Edit ${item.name}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(item.id)}
          aria-label={`Delete ${item.name}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}
