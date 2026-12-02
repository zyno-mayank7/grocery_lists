import { ShoppingBag, CheckCircle2 } from 'lucide-react';
import { CATEGORIES, CATEGORY_STYLES } from '../constants/categories';
import { calculateTotalPaise, formatINRFromPaise } from '../utils/calculateTotal';
import { ItemRow } from './ItemRow';

export function ItemList({ items, onToggleBought, onUpdateItem, onDeleteItem }) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          Your grocery list is empty
        </h3>
        <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
          Add your first item above with quantity and price per unit to start tracking your spend.
        </p>
      </div>
    );
  }

  const uncheckedItems = items.filter((item) => !item.bought);
  const checkedItems = items.filter((item) => item.bought);

  const groupedUnchecked = CATEGORIES.map((category) => {
    const groupItems = uncheckedItems.filter((item) => item.category === category);
    return {
      category,
      items: groupItems,
      subtotalPaise: calculateTotalPaise(groupItems),
    };
  }).filter((group) => group.items.length > 0);

  const checkedTotalPaise = calculateTotalPaise(checkedItems);

  return (
    <div className="space-y-5">
      {groupedUnchecked.map(({ category, items: groupItems, subtotalPaise }) => {
        const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.Other;
        return (
          <section key={category} aria-label={category}>
            <div className="mb-2 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                <h2 className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-400">
                  {category}
                </h2>
                <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {groupItems.length}
                </span>
              </div>
              <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-400">
                Subtotal: {formatINRFromPaise(subtotalPaise)}
              </span>
            </div>

            <ul className="space-y-2">
              {groupItems.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  onToggleBought={onToggleBought}
                  onUpdate={onUpdateItem}
                  onDelete={onDeleteItem}
                />
              ))}
            </ul>
          </section>
        );
      })}

      {checkedItems.length > 0 && (
        <section aria-label="Checked items" className="pt-1">
          <div className="mb-2 flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <h2 className="text-xs font-semibold tracking-wider uppercase">
                Bought ({checkedItems.length})
              </h2>
            </div>
            <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
              {formatINRFromPaise(checkedTotalPaise)}
            </span>
          </div>

          <ul className="space-y-2">
            {checkedItems.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                showCategoryBadge
                onToggleBought={onToggleBought}
                onUpdate={onUpdateItem}
                onDelete={onDeleteItem}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
