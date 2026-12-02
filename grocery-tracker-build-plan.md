# Grocery Tracker: Phase-by-Phase Build Plan (for Antigravity)

A grocery list app where you add items, enter the price of each, and see the total cost of your shopping.

**Stack:** React + Vite + Tailwind, data saved in localStorage (no backend needed).

**How to use this file:** Paste each phase's prompt into Antigravity. Finish and test one phase before starting the next.

---

## Phase 0: Project setup and spec

**Goal:** a running empty app and a written spec the agent can refer back to.

**Prompt:**

> Create a new React + Vite + Tailwind project called `grocery-tracker`. Before writing any code, create a `SPEC.md` describing a grocery list app: users add items with name, quantity, and price per unit; each item shows a line total (quantity × price); the app shows a grand total in ₹. Mobile-first, no backend, data saved in localStorage. Then scaffold the project, make sure `npm run dev` works, and show me the folder structure.

**Check:** the dev server runs and shows a blank page with a title.

---

## Phase 1: Core list (no prices yet)

**Goal:** add, view, and delete items.

**Prompt:**

> Read SPEC.md. Build the basic list: a form with an item name input and an Add button, and a list below it. Each item has a delete button. Use a `useState` array of items with `{ id, name }`. Validate that empty names can't be added. Keep components separate: `AddItemForm`, `ItemList`, `ItemRow`.

**Check:** you can add and delete items, and empty input is rejected.

---

## Phase 2: Quantity, price, and totals (the main feature)

**Goal:** line totals and the grand total.

**Prompt:**

> Extend each item to `{ id, name, quantity, price }`. Add quantity (default 1) and price per unit (₹) fields to the form. In each row, show the line total (quantity × price). At the bottom, show a sticky "Total: ₹X" bar that sums all line totals. Prevent negative or non-numeric values, and format money to 2 decimals using `toLocaleString('en-IN')`. Write a small `calculateTotal` utility function and add unit tests for it, including empty list, decimals, and large quantities.

**Check:** milk ₹30 × 2 plus rice ₹60 × 1 should show a total of ₹120.

---

## Phase 3: Save data and allow editing

**Goal:** the list survives a page refresh, and mistakes can be fixed.

**Prompt:**

> Persist items in localStorage with a custom `useLocalStorage` hook. Add inline editing so I can tap an item to change its name, quantity, or price. Add a "Clear all" button with a confirmation prompt. Handle corrupted or missing localStorage data without crashing.

**Check:** refresh the page and the list is still there. Edit a price and the total updates.

---

## Phase 4: Shopping-mode features

**Goal:** make it useful while you're in the shop.

**Prompt:**

> Add a checkbox to each item to mark it as bought. Show two totals: "Total planned" (all items) and "Spent so far" (checked items only). Add an optional budget input; if the total exceeds the budget, turn the total bar red and show how much over budget I am. Move checked items to the bottom with a strikethrough.

**Check:** tick items off and "Spent so far" changes. Set a budget lower than the total and the warning appears.

---

## Phase 5: Organization (optional upgrades)

Pick whichever you want.

**Categories:**

> Add a category dropdown (Vegetables, Dairy, Grains, Snacks, Other), group the list by category, and show a subtotal for each.

**Multiple lists:**

> Let me create named lists (e.g. "Weekly", "Party") and switch between them, with each list saved separately.

**History:**

> Add a "Finish shopping" button that saves the list with today's date and total, and a history page showing past trips.

---

## Phase 6: Polish and deployment

**Prompt:**

> Make the UI fully responsive and polished for mobile screens. Add dark mode, empty-state messages, and keyboard support (Enter to add). Turn it into a PWA so I can install it on my phone and use it offline. Run a Lighthouse check and fix any major issues. Then deploy to Vercel or Netlify and give me the steps.

---

## Tips for working with Antigravity

- **Start each phase with "Read SPEC.md"** and update the spec at the end of each phase so the agent keeps context.
- **Review the diff before accepting.** In Phase 2 especially, read the total calculation yourself, since this is the feature that must be correct.
- **Commit to git after each phase** so you can roll back if the agent breaks something later.
- **Ask for tests on the money logic.** Floating-point bugs (like 0.1 + 0.2) are a classic problem. Consider storing prices in paise (integers) and converting for display.

---

## Progress checklist

- [ ] Phase 0: Setup and spec
- [ ] Phase 1: Core list
- [ ] Phase 2: Quantity, price, totals
- [ ] Phase 3: Persistence and editing
- [ ] Phase 4: Shopping mode and budget
- [ ] Phase 5: Categories / multiple lists / history (optional)
- [ ] Phase 6: Polish and deploy
