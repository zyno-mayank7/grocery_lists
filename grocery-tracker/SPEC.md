# Grocery Tracker — Product & Technical Specification

## Overview
**Grocery Tracker** is a mobile-first, offline-capable Progressive Web App (PWA) for managing grocery shopping lists, tracking item prices, monitoring budgets in Indian Rupees (₹), and reviewing past shopping trips. All data is stored locally in `localStorage` with zero backend dependencies.

## Core Data Model

### Item
- `id`: `string` (UUID / unique identifier)
- `name`: `string` (required, non-empty trimmed string)
- `quantity`: `number` (positive number, default `1`, supports decimals such as `0.5`, `1.5`, `2`)
- `pricePaise`: `number` (non-negative integer stored in paise to avoid floating-point arithmetic drift; ₹1 = 100 paise)
- `category`: `'Vegetables' | 'Dairy' | 'Grains' | 'Snacks' | 'Other'` (default `'Other'`)
- `bought`: `boolean` (default `false`)

### Grocery List
- `id`: `string`
- `name`: `string` (e.g., `"Weekly"`, `"Party"`)
- `budgetPaise`: `number | null` (optional per-list budget in paise)
- `items`: `Item[]`
- `updatedAt`: `string` (ISO timestamp)

### Shopping Trip (History)
- `id`: `string`
- `listName`: `string`
- `date`: `string` (ISO timestamp)
- `items`: `Item[]`
- `totalPlannedPaise`: `number`
- `totalSpentPaise`: `number`

## Functional Requirements

### 1. Item Management
- **AddItemForm**: Inputs for item name (required), quantity (default `1`), unit price in ₹ (non-negative, defaults to `0` if left blank or validates non-negative numeric input), and category dropdown (`Vegetables`, `Dairy`, `Grains`, `Snacks`, `Other`). Pressing `Enter` submits the form; empty/whitespace names are rejected with clear inline validation.
- **Inline Editing**: Tapping/clicking an item (or its Edit button) opens inline edit fields for name, quantity, unit price (₹), and category. Supports `Enter` to save and `Escape` to cancel.
- **Delete & Clear All**: Each item has a delete button. A "Clear all" button clears the active list after an in-app confirmation prompt.

### 2. Money & Totals Logic
- Internal calculations use integer paise (`pricePaise`) and scaled integer quantities (`Math.round(quantity * 1000)`) so expressions like `0.1 + 0.2` or `1.5 * 33.33` never suffer IEEE-754 floating-point drift.
- **Line Total**: `Math.round((pricePaise * Math.round(quantity * 1000)) / 1000)` paise.
- **Formatting**: Displayed in ₹ formatted to 2 decimal places using `toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })`.
- **Sticky Bottom Bar**:
  - **Total planned**: sum of line totals for all items in the active list.
  - **Spent so far**: sum of line totals for checked (`bought === true`) items only.
  - **Budget indicator**: optional budget input per list; if `totalPlannedPaise > budgetPaise`, the sticky total bar switches to a high-contrast red alert style and displays `Over budget by ₹X`.

### 3. Shopping Mode
- Each `ItemRow` includes a checkbox to toggle `bought`.
- Checked items are rendered with a strikethrough and moved to a dedicated **"Bought / Checked off"** section at the bottom of the list so remaining items stay front and center.
- Unchecked items are grouped by category (`Vegetables`, `Dairy`, `Grains`, `Snacks`, `Other`), with a category subtotal (covering all items in that category) shown in each category header.

### 4. Multiple Lists & History
- Users can create named lists (e.g., `"Weekly"`, `"Party"`), rename lists, delete lists (keeping at least one list), and switch between them.
- **"Finish shopping"** button records a snapshot of the current list (date, list name, items, total planned, spent total) into shopping history and lets the user view past trips on the **History** tab. Past trips can be inspected, restored as a new/current list, or deleted.

### 5. Persistence, Polish & PWA
- Custom `useLocalStorage` hook safely reads/writes JSON and recovers gracefully from missing or corrupted `localStorage` data without crashing.
- Responsive mobile-first layout, light & dark mode toggle (persisted), empty-state illustrations/messages, keyboard accessibility, and PWA support (`manifest.webmanifest` + Service Worker for offline caching and home-screen installability).

## Architecture
```
grocery-tracker/
├── public/
│   ├── icons/
│   │   ├── icon.svg
│   │   └── icon-maskable.svg
│   ├── manifest.webmanifest
│   └── sw.js
├── src/
│   ├── components/
│   │   ├── AddItemForm.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── HistoryView.jsx
│   │   ├── ItemList.jsx
│   │   ├── ItemRow.jsx
│   │   ├── ListSelector.jsx
│   │   └── TotalBar.jsx
│   ├── constants/
│   │   └── categories.js
│   ├── hooks/
│   │   └── useLocalStorage.js
│   ├── utils/
│   │   ├── calculateTotal.js
│   │   └── calculateTotal.test.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── SPEC.md
├── index.html
├── package.json
└── vite.config.js
```
