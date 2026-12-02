import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

describe('Grocery Tracker App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('rejects empty item names and adds valid items with line totals and grand total', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/please enter an item name/i);

    fireEvent.change(screen.getByLabelText(/item name/i), { target: { value: 'Milk' } });
    fireEvent.change(screen.getByLabelText(/^qty$/i), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText(/price \(₹\)/i), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Dairy' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));

    fireEvent.change(screen.getByLabelText(/item name/i), { target: { value: 'Rice' } });
    fireEvent.change(screen.getByLabelText(/^qty$/i), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText(/price \(₹\)/i), { target: { value: '60' } });
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Grains' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(screen.getByText('Milk')).toBeInTheDocument();
    expect(screen.getByText('Rice')).toBeInTheDocument();
    expect(screen.getAllByText('₹60.00').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('₹120.00')).toBeInTheDocument();
  });

  it('supports inline editing and updates totals', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/item name/i), { target: { value: 'Apples' } });
    fireEvent.change(screen.getByLabelText(/^qty$/i), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText(/price \(₹\)/i), { target: { value: '80' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));

    fireEvent.click(screen.getByLabelText(/edit apples/i));
    fireEvent.change(screen.getByLabelText(/edit quantity/i), { target: { value: '2.5' } });
    fireEvent.click(screen.getByLabelText(/save changes/i));

    expect(screen.getAllByText('₹200.00').length).toBeGreaterThanOrEqual(2);
  });

  it('tracks bought items, spent so far, and budget overage alert', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/item name/i), { target: { value: 'Milk' } });
    fireEvent.change(screen.getByLabelText(/^qty$/i), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText(/price \(₹\)/i), { target: { value: '30' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));

    fireEvent.change(screen.getByLabelText(/item name/i), { target: { value: 'Rice' } });
    fireEvent.change(screen.getByLabelText(/^qty$/i), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText(/price \(₹\)/i), { target: { value: '60' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));

    fireEvent.change(screen.getByLabelText(/budget \(₹\)/i), { target: { value: '100' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/over budget by ₹20\.00/i);

    fireEvent.click(screen.getByLabelText(/mark milk as bought/i));
    const boughtSection = screen.getByRole('region', { name: /checked items/i });
    expect(within(boughtSection).getByText('Milk')).toBeInTheDocument();
    expect(screen.getByText('₹60.00', { selector: 'p' })).toBeInTheDocument();
  });

  it('supports multiple lists, finishing shopping into history, clear all confirmation, and dark mode', () => {
    render(<App />);

    // Create a second list
    fireEvent.click(screen.getByRole('button', { name: /new list/i }));
    fireEvent.change(screen.getByLabelText(/new list name/i), { target: { value: 'Party' } });
    fireEvent.click(screen.getByLabelText(/create list/i));
    expect(screen.getByRole('button', { name: /^party/i })).toBeInTheDocument();

    // Add item & finish shopping
    fireEvent.change(screen.getByLabelText(/item name/i), { target: { value: 'Chips' } });
    fireEvent.change(screen.getByLabelText(/^qty$/i), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText(/price \(₹\)/i), { target: { value: '20' } });
    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    fireEvent.click(screen.getByRole('button', { name: /finish shopping/i }));

    // Check History view
    fireEvent.click(screen.getByRole('button', { name: /^history/i }));
    expect(screen.getByText('Party')).toBeInTheDocument();
    expect(screen.getByText(/planned: ₹60\.00/i)).toBeInTheDocument();

    // Return to List and clear all via confirmation dialog
    fireEvent.click(screen.getByRole('button', { name: /^list$/i }));
    fireEvent.click(screen.getByRole('button', { name: /clear all/i }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /clear all/i }));
    expect(screen.getByText(/your grocery list is empty/i)).toBeInTheDocument();

    // Toggle dark mode
    fireEvent.click(screen.getByLabelText(/switch to dark mode/i));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('recovers gracefully from corrupted localStorage data', () => {
    window.localStorage.setItem('grocery-tracker:lists:v1', '{not-valid-json');
    window.localStorage.setItem('grocery-tracker:history:v1', '"bad"');

    render(<App />);
    expect(screen.getByText(/your grocery list is empty/i)).toBeInTheDocument();
  });
});
