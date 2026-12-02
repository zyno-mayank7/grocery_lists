import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import { rupeesToPaise } from '../utils/calculateTotal';

export function AddItemForm({ onAddItem }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Other');
  const [error, setError] = useState('');
  const nameInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter an item name.');
      nameInputRef.current?.focus();
      return;
    }

    const parsedQty = Number(quantity);
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      setError('Quantity must be a positive number.');
      return;
    }

    const parsedPrice = price.trim() === '' ? 0 : Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Price must be a valid non-negative number.');
      return;
    }

    onAddItem({
      name: trimmedName,
      quantity: parsedQty,
      pricePaise: rupeesToPaise(parsedPrice),
      category,
    });

    setName('');
    setQuantity('1');
    setPrice('');
    setError('');
    nameInputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      noValidate
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <label
            htmlFor="item-name"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Item name
          </label>
          <input
            ref={nameInputRef}
            id="item-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Milk, Tomatoes, Rice"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-emerald-400 dark:focus:bg-slate-800"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:col-span-4">
          <div>
            <label
              htmlFor="item-qty"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Qty
            </label>
            <input
              id="item-qty"
              type="number"
              inputMode="decimal"
              min="0.001"
              step="any"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                if (error) setError('');
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-emerald-400 dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <label
              htmlFor="item-price"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Price (₹)
            </label>
            <input
              id="item-price"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                if (error) setError('');
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-emerald-400 dark:focus:bg-slate-800"
            />
          </div>
        </div>

        <div className="flex items-end gap-2 sm:col-span-3">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="item-category"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Category
            </label>
            <select
              id="item-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-emerald-400 dark:focus:bg-slate-800"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}
