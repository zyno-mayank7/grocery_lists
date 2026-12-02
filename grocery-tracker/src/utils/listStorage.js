import { CATEGORIES } from '../constants/categories';
import { rupeesToPaise, sanitizePositiveNumber } from './calculateTotal';

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeCategory(category) {
  return CATEGORIES.includes(category) ? category : 'Other';
}

export function normalizeItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!name) return null;

  const quantity = sanitizePositiveNumber(raw.quantity, 1);
  const safeQuantity = quantity > 0 ? quantity : 1;

  let pricePaise = 0;
  if (typeof raw.pricePaise === 'number' && Number.isFinite(raw.pricePaise)) {
    pricePaise = Math.max(0, Math.round(raw.pricePaise));
  } else if (raw.price !== undefined) {
    pricePaise = rupeesToPaise(raw.price);
  }

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : createId(),
    name,
    quantity: safeQuantity,
    pricePaise,
    category: normalizeCategory(raw.category),
    bought: Boolean(raw.bought),
  };
}

export function createDefaultList(name = 'Weekly') {
  return {
    id: createId(),
    name: name.trim() || 'Weekly',
    budgetPaise: null,
    items: [],
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeList(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Grocery List';
  const items = Array.isArray(raw.items)
    ? raw.items.map(normalizeItem).filter(Boolean)
    : [];

  let budgetPaise = null;
  if (typeof raw.budgetPaise === 'number' && Number.isFinite(raw.budgetPaise) && raw.budgetPaise >= 0) {
    budgetPaise = Math.round(raw.budgetPaise);
  }

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : createId(),
    name,
    budgetPaise,
    items,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

export function isValidListsData(parsed) {
  return Array.isArray(parsed) && parsed.length > 0 && parsed.every((entry) => entry && typeof entry === 'object');
}

export function isValidHistoryData(parsed) {
  return Array.isArray(parsed);
}
