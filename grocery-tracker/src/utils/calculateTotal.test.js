import { describe, expect, it } from 'vitest';
import {
  calculateLineTotalPaise,
  calculateTotal,
  calculateTotalPaise,
  formatINR,
  formatINRFromPaise,
  paiseToRupees,
  rupeesToPaise,
} from './calculateTotal';

describe('calculateTotal & money utilities', () => {
  it('returns 0 for an empty list or invalid input', () => {
    expect(calculateTotal([])).toBe(0);
    expect(calculateTotalPaise([])).toBe(0);
    expect(calculateTotal(null)).toBe(0);
    expect(calculateTotal(undefined)).toBe(0);
  });

  it('calculates the Phase 2 reference check: milk ₹30 x 2 + rice ₹60 x 1 = ₹120', () => {
    const items = [
      { id: '1', name: 'Milk', quantity: 2, price: 30, bought: false },
      { id: '2', name: 'Rice', quantity: 1, price: 60, bought: false },
    ];
    expect(calculateTotal(items)).toBe(120);
    expect(formatINRFromPaise(calculateTotalPaise(items))).toBe('₹120.00');
  });

  it('avoids IEEE-754 floating-point drift (0.1 + 0.2 = 0.3)', () => {
    const items = [
      { id: '1', name: 'Item A', quantity: 1, price: 0.1 },
      { id: '2', name: 'Item B', quantity: 1, price: 0.2 },
    ];
    expect(calculateTotal(items)).toBe(0.3);
    expect(calculateTotalPaise(items)).toBe(30);
    expect(formatINRFromPaise(30)).toBe('₹0.30');
  });

  it('handles decimal quantities and decimal unit prices accurately', () => {
    const items = [
      { id: '1', name: 'Tomatoes', quantity: 1.5, pricePaise: rupeesToPaise(33.33) },
      { id: '2', name: 'Paneer', quantity: 0.25, pricePaise: rupeesToPaise(400) },
    ];
    // 1.5 * 33.33 = 49.995 -> 5000 paise (₹50.00); 0.25 * 400 = 10000 paise (₹100.00)
    expect(calculateLineTotalPaise(items[0])).toBe(5000);
    expect(calculateLineTotalPaise(items[1])).toBe(10000);
    expect(calculateTotal(items)).toBe(150);
  });

  it('handles large quantities and large totals with Indian locale formatting', () => {
    const items = [
      { id: '1', name: 'Basmati Sack', quantity: 1000, pricePaise: rupeesToPaise(125.5) },
      { id: '2', name: 'Oil Tin', quantity: 50, pricePaise: rupeesToPaise(2400) },
    ];
    // 125,500 + 120,000 = 245,500
    expect(calculateTotal(items)).toBe(245500);
    expect(formatINRFromPaise(calculateTotalPaise(items))).toBe('₹2,45,500.00');
  });

  it('supports onlyBought option for shopping mode spent-so-far totals', () => {
    const items = [
      { id: '1', name: 'Milk', quantity: 2, pricePaise: 3000, bought: true },
      { id: '2', name: 'Rice', quantity: 1, pricePaise: 6000, bought: false },
      { id: '3', name: 'Bread', quantity: 1, pricePaise: 4500, bought: true },
    ];
    expect(calculateTotal(items)).toBe(165);
    expect(calculateTotal(items, { onlyBought: true })).toBe(105);
  });

  it('clamps negative and non-numeric values safely to 0', () => {
    expect(rupeesToPaise(-50)).toBe(0);
    expect(rupeesToPaise('abc')).toBe(0);
    expect(paiseToRupees(NaN)).toBe(0);
    expect(formatINR(-10)).toBe('₹0.00');
    expect(
      calculateTotal([
        { id: '1', name: 'Bad qty', quantity: -2, price: 50 },
        { id: '2', name: 'Bad price', quantity: 2, price: 'not-a-number' },
      ])
    ).toBe(0);
  });
});
