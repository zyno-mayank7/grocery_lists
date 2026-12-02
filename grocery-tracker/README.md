# Grocery Tracker

A mobile-first, offline-capable Progressive Web App (PWA) for managing grocery lists, tracking item prices in Indian Rupees (₹), monitoring budgets, and reviewing past shopping trips — with zero backend dependencies.

## Features
- **Exact ₹ Arithmetic**: Prices are stored in integer paise (₹1 = 100 paise) and formatted to 2 decimal places using `toLocaleString('en-IN')`.
- **Add, Inline Edit & Delete**: Add items with name, quantity (supports decimals), unit price, and category (`Vegetables`, `Dairy`, `Grains`, `Snacks`, `Other`). Tap any item to edit inline (`Enter` to save, `Escape` to cancel).
- **Shopping Mode & Budget Alerts**: Check off items as you shop; bought items move to a bottom section with strikethrough. Live sticky bottom bar tracks **Total planned**, **Spent so far**, and turns red when over your optional budget.
- **Categories & Multiple Lists**: Group pending items by category with per-category subtotals, and create/rename/switch/delete named lists (e.g., `Weekly`, `Party`).
- **Shopping History**: Save completed runs with **Finish shopping**, view past trips with expandable item breakdowns, and reuse any past list.
- **Offline PWA & Dark Mode**: Persists in `localStorage` with corrupted-data recovery, dark mode toggle, keyboard shortcuts, and Service Worker + Web App Manifest support.

## Local Development

```bash
cd grocery-tracker
npm install
npm run dev
```

## Testing & Build

```bash
npm test        # Run Vitest unit & component tests
npm run lint    # Run oxlint
npm run build   # Build production bundle to dist/
```

## Deploying to Vercel or Netlify

### Vercel
1. Push the `grocery-tracker` folder (or repo) to GitHub/GitLab/Bitbucket.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Set **Root Directory** to `grocery-tracker` (if the build plan lives at the repo root).
4. Vercel auto-detects **Vite** (`npm run build`, output directory `dist`). Click **Deploy**.

### Netlify
1. Go to [app.netlify.com](https://app.netlify.com) and click **Add new site → Import an existing project** (or drag-and-drop the `grocery-tracker/dist` folder after running `npm run build`).
2. Set **Base directory** to `grocery-tracker`, **Build command** to `npm run build`, and **Publish directory** to `dist`.
3. Click **Deploy site**.
