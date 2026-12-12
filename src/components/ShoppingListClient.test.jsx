import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ShoppingListClient from './ShoppingListClient';

// Mock dependencies
jest.mock('@/lib/supabase/client', () => ({
  createSupabaseClient: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({
    refresh: jest.fn(),
  })),
}));

jest.mock('@/lib/notify', () => ({
  notify: { success: jest.fn(), warning: jest.fn(), error: jest.fn(), info: jest.fn() },
}));

import { createSupabaseClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { notify } from '@/lib/notify';

describe('ShoppingListClient CRUD Operations', () => {
  const mockSupabase = {
    from: jest.fn(),
  };
  const mockRouter = { refresh: jest.fn() };

  const sampleProducts = [
    {
      id: 1,
      name: 'Rice',
      categories: { name: 'Grains' },
      quantity: 5,
      units: { name: 'kg' },
    },
    {
      id: 2,
      name: 'Sugar',
      categories: { name: 'Sweeteners' },
      quantity: 0,
      units: { name: 'kg' },
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    createSupabaseClient.mockReturnValue(mockSupabase);
    useRouter.mockReturnValue(mockRouter);
    jest.spyOn(mockSupabase, 'from').mockReturnValue(mockSupabase);
  });

  describe('Render', () => {
    it('renders shopping list items correctly', () => {
      render(<ShoppingListClient products={sampleProducts} />);

      expect(screen.getByText('Rice')).toBeInTheDocument();
      expect(screen.getByText('Sugar')).toBeInTheDocument();
      expect(screen.getByText(/5 kg/)).toBeInTheDocument();
      expect(screen.getByText(/0 kg/)).toBeInTheDocument();
    });

    it('shows empty state when no items need restocking', () => {
      render(<ShoppingListClient products={[]} />);

      expect(screen.getByText('All stocked up!')).toBeInTheDocument();
      expect(screen.getByText('Nothing needs restocking right now.')).toBeInTheDocument();
    });

    it('displays item count in badge', () => {
      render(<ShoppingListClient products={sampleProducts} />);
      expect(screen.getByText('2 items')).toBeInTheDocument();
    });

    it('displays current quantity for each item', () => {
      render(<ShoppingListClient products={sampleProducts} />);
      expect(screen.getByText(/5\s*kg/)).toBeInTheDocument();
      expect(screen.getByText(/0\s*kg/)).toBeInTheDocument();
    });
  });

  describe('Restock Operation (Update)', () => {
    it('shows input and Update button when Restock clicked', async () => {
      const user = userEvent.setup();
      render(<ShoppingListClient products={sampleProducts} />);

      await user.click(screen.getAllByText('Restock to how many?', { exact: false })[0]);
      expect(screen.getByPlaceholderText('Add quantity')).toBeInTheDocument();
      expect(screen.getByText('Update')).toBeInTheDocument();
    });

    it('switches restock target when different product clicked', async () => {
      const user = userEvent.setup();
      render(<ShoppingListClient products={sampleProducts} />);

      // Open restock for first product
      await user.click(screen.getAllByText('Restock to how many?', { exact: false })[0]);
      await user.type(screen.getByPlaceholderText('Add quantity'), '10');

      // Click second product's restock button — first product's input disappears
      await user.click(screen.getAllByText('Restock to how many?', { exact: false })[0]);

      // The new input should have empty value
      expect(screen.getByPlaceholderText('Add quantity')).toHaveValue(null);
    });

    it('restocks product successfully', async () => {
      const user = userEvent.setup();
      const mockUpdate = jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ error: null }))
      }));
      mockSupabase.from.mockReturnValue({
        update: mockUpdate,
      });

      render(<ShoppingListClient products={sampleProducts} />);

      await user.click(screen.getAllByText('Restock to how many?', { exact: false })[0]);
      await user.type(screen.getByPlaceholderText('Add quantity'), '20');
      await user.click(screen.getByText('Update'));

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith({
          quantity: 25, // current 5 + 20
        });
      });

      // Ticked off straight away; the list refreshes once the row has gone
      expect(notify.success).toHaveBeenCalledWith('Rice restocked');
      expect(screen.getByText('Rice').closest('li')).toHaveAttribute('data-state', 'checked-off');
      expect(screen.getByText('Restocked')).toBeInTheDocument();
      await waitFor(() => expect(mockRouter.refresh).toHaveBeenCalled());
    });

    it('keeps an item that is still at or below its minimum, with a warning', async () => {
      const user = userEvent.setup();
      mockSupabase.from.mockReturnValue({
        update: jest.fn(() => ({ eq: jest.fn(() => Promise.resolve({ error: null })) })),
      });

      render(
        <ShoppingListClient
          products={[{ ...sampleProducts[0], low_stock_threshold: 10 }]}
        />
      );

      await user.click(screen.getByRole('button', { name: 'Restock to how many?' }));
      await user.type(screen.getByPlaceholderText('Add quantity'), '2'); // 5 + 2 = 7
      await user.click(screen.getByRole('button', { name: 'Update' }));

      await waitFor(() => expect(notify.warning).toHaveBeenCalledWith('Rice is still low'));
      expect(notify.success).not.toHaveBeenCalled();
      expect(screen.getByText('Rice').closest('li')).not.toHaveAttribute('data-state');
      expect(mockRouter.refresh).toHaveBeenCalled();
    });

    it('labels the restock input with what it asks for', async () => {
      const user = userEvent.setup();
      render(<ShoppingListClient products={sampleProducts} />);

      await user.click(screen.getAllByRole('button', { name: 'Restock to how many?' })[0]);
      expect(screen.getByLabelText('How many kg did you buy?')).toHaveFocus();
      expect(screen.getByText('Adds to the 5 kg you have.')).toBeInTheDocument();
    });

    it('restocks product from zero correctly', async () => {
      const user = userEvent.setup();
      const mockUpdate = jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ error: null }))
      }));
      mockSupabase.from.mockReturnValue({
        update: mockUpdate,
      });

      render(<ShoppingListClient products={sampleProducts} />);

      // Sugar has quantity 0
      const restockButtons = screen.getAllByText('Restock to how many?', { exact: false });
      await user.click(restockButtons[1]); // Sugar
      await user.type(screen.getByPlaceholderText('Add quantity'), '5');
      await user.click(screen.getByText('Update'));

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith({
          quantity: 5, // 0 + 5
        });
      });
    });

    it('handles update failure', async () => {
      const user = userEvent.setup();
      const mockUpdate = jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ error: { message: 'Failed' } }))
      }));
      mockSupabase.from.mockReturnValue({
        update: mockUpdate,
      });

      render(<ShoppingListClient products={sampleProducts} />);

      await user.click(screen.getAllByText('Restock to how many?', { exact: false })[0]);
      await user.type(screen.getByPlaceholderText('Add quantity'), '10');
      await user.click(screen.getByText('Update'));

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalled();
      });
      await waitFor(() =>
        expect(notify.error).toHaveBeenCalledWith('Failed to restock. Please try again.'),
      );
      // The form stays open so the amount can be fixed and sent again
      expect(screen.getByPlaceholderText('Add quantity')).toHaveValue(10);
      expect(mockRouter.refresh).not.toHaveBeenCalled();
    });
  });
});
