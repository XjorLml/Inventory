import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomeClient from './HomeClient';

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

jest.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children, open, onOpenChange }) => (open ? <div data-testid="dialog">{children}<button onClick={() => onOpenChange?.(false)}>Close Dialog</button></div> : null),
  DialogContent: ({ children }) => <div>{children}</div>,
  DialogHeader: ({ children }) => <div>{children}</div>,
  DialogTitle: ({ children }) => <h2>{children}</h2>,
  DialogDescription: ({ children }) => <p>{children}</p>,
  DialogFooter: ({ children }) => <div>{children}</div>,
  DialogOverlay: () => null,
  DialogPortal: ({ children }) => <>{children}</>,
  DialogClose: ({ children }) => <button>{children}</button>,
  DialogTrigger: ({ children }) => <>{children}</>,
}));

// Local weather is off unless a test turns it on
const mockWeatherOff = { enabled: false, status: 'off', weather: null, alert: null };
jest.mock('@/lib/local-weather', () => ({
  useLocalWeather: jest.fn(() => mockWeatherOff),
}));

import { createSupabaseClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { notify } from '@/lib/notify';
import { useLocalWeather } from '@/lib/local-weather';
import { sampleWeather } from '@/lib/weather';

describe('HomeClient CRUD Operations', () => {
  const mockSupabase = {
    from: jest.fn(),
  };
  const mockRouter = { refresh: jest.fn() };

  const sampleProducts = [
    {
      id: 1,
      name: 'Rice',
      quantity: 50,
      low_stock_threshold: 10,
      categories: { name: 'Grains' },
      units: { name: 'kg' },
    },
    {
      id: 2,
      name: 'Sugar',
      quantity: 5,
      low_stock_threshold: 10,
      categories: { name: 'Sweeteners' },
      units: { name: 'kg' },
    },
  ];

  const sampleCategories = [
    { name: 'Grains' },
    { name: 'Sweeteners' },
  ];

  // The update call resolves with { error }
  const mockSave = (result = { error: null }) => {
    const eq = jest.fn(() => Promise.resolve(result));
    const update = jest.fn(() => ({ eq }));
    mockSupabase.from.mockReturnValue({ update });
    return { update, eq };
  };

  const stepper = (name) => screen.getByRole('group', { name: `Quantity of ${name}` });
  const shownQuantity = (name) => within(stepper(name)).getByRole('status');

  beforeEach(() => {
    jest.clearAllMocks();
    createSupabaseClient.mockReturnValue(mockSupabase);
    useRouter.mockReturnValue(mockRouter);
    jest.spyOn(mockSupabase, 'from').mockReturnValue(mockSupabase);
  });

  describe('Render', () => {
    it('renders products correctly', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);
      expect(screen.getByText('Rice')).toBeInTheDocument();
      expect(screen.getByText('Sugar')).toBeInTheDocument();
      expect(shownQuantity('Rice')).toHaveTextContent('50');
    });

    it('displays a low stock status for low quantity items', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);
      const sugarRow = screen.getByText('Sugar').closest('li');
      expect(within(sugarRow).getByText('Low stock')).toBeInTheDocument();
    });

    it('does not show low stock indicator for well-stocked items', () => {
      render(<HomeClient products={[sampleProducts[0]]} categories={sampleCategories} />);
      expect(screen.queryByText(/Low stock/i)).not.toBeInTheDocument();
    });

    it('shows out of stock for items at zero', () => {
      render(
        <HomeClient
          products={[{ ...sampleProducts[1], quantity: 0 }]}
          categories={sampleCategories}
        />
      );
      expect(screen.getByText('Out of stock')).toBeInTheDocument();
    });

    it('renders category filter chips with counts', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);
      expect(screen.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: /^Grains/ })).toHaveAttribute('aria-pressed', 'false');
      expect(screen.getByRole('button', { name: /^Sweeteners/ })).toBeInTheDocument();
    });

    it('shows an empty state that links to adding the first item', () => {
      render(<HomeClient products={[]} categories={sampleCategories} />);
      expect(screen.getByRole('heading', { name: 'No items yet' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Add your first item' })).toHaveAttribute(
        'href',
        '/products?add=1'
      );
      // No second add button, sort or chips when there is nothing to show
      expect(screen.queryByRole('link', { name: 'Add item' })).not.toBeInTheDocument();
      expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    });

    it('links the add button to the product form', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);
      expect(screen.getByRole('link', { name: 'Add item' })).toHaveAttribute(
        'href',
        '/products?add=1'
      );
    });
  });

  describe('Category Filtering', () => {
    it('filters products by All category', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);
      // "All" should be active by default and show all products
      expect(screen.getByText('Rice')).toBeInTheDocument();
      expect(screen.getByText('Sugar')).toBeInTheDocument();
    });

    it('filters products by specific category', async () => {
      const user = userEvent.setup();
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: /^Grains/ }));

      expect(screen.getByText('Rice')).toBeInTheDocument();
      expect(screen.queryByText('Sugar')).not.toBeInTheDocument();
    });

    it('offers to show everything when a category is empty', async () => {
      const user = userEvent.setup();
      render(
        <HomeClient
          products={sampleProducts}
          categories={[...sampleCategories, { name: 'Canned goods' }]}
        />
      );

      await user.click(screen.getByRole('button', { name: /^Canned goods/ }));
      expect(screen.getByRole('heading', { name: 'Nothing in Canned goods yet' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Show all' }));
      expect(screen.getByText('Rice')).toBeInTheDocument();
      expect(screen.getByText('Sugar')).toBeInTheDocument();
    });
  });

  describe('Adjust Quantity Dialog', () => {
    const openSheet = (user) =>
      user.click(screen.getByRole('button', { name: 'Set quantity of Rice, 50 kg' }));

    it('opens when the quantity is tapped', async () => {
      const user = userEvent.setup();
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await openSheet(user);
      expect(screen.getByText('Adjust quantity')).toBeInTheDocument();
      expect(screen.getByDisplayValue('50')).toBeInTheDocument(); // initial quantity
    });

    it('dialog shows correct product name', async () => {
      const user = userEvent.setup();
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await openSheet(user);
      const dialog = screen.getByTestId('dialog');
      expect(dialog).toHaveTextContent('Rice');
    });

    it('increments/decrements quantity with dialog buttons', async () => {
      const user = userEvent.setup();
      const { update } = mockSave();
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await openSheet(user);
      const dialog = within(screen.getByTestId('dialog'));

      await user.click(dialog.getByRole('button', { name: 'Increase quantity of Rice' }));
      expect(screen.getByDisplayValue('51')).toBeInTheDocument();

      await user.click(dialog.getByRole('button', { name: 'Decrease quantity of Rice' }));
      expect(screen.getByDisplayValue('50')).toBeInTheDocument();

      // Nothing is saved until Done
      expect(update).not.toHaveBeenCalled();
    });

    it('saves adjusted quantity successfully', async () => {
      const user = userEvent.setup();
      const { update, eq } = mockSave();

      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await openSheet(user);
      const qtyInput = screen.getByLabelText('Or type the amount');
      await user.clear(qtyInput);
      await user.type(qtyInput, '75');
      await user.click(screen.getByRole('button', { name: 'Done' }));

      await waitFor(() => {
        expect(update).toHaveBeenCalledWith({
          quantity: 75,
        });
      });
      expect(eq).toHaveBeenCalledWith('id', 1);
      expect(screen.queryByTestId('dialog')).not.toBeInTheDocument();
      await waitFor(() => expect(mockRouter.refresh).toHaveBeenCalled());
    });

    it('does not save when the quantity is unchanged', async () => {
      const user = userEvent.setup();
      const { update } = mockSave();
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await openSheet(user);
      await user.click(screen.getByRole('button', { name: 'Done' }));

      expect(screen.queryByTestId('dialog')).not.toBeInTheDocument();
      expect(update).not.toHaveBeenCalled();
    });

    it('rejects an empty quantity and keeps the dialog open', async () => {
      const user = userEvent.setup();
      const { update } = mockSave();
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await openSheet(user);
      await user.clear(screen.getByLabelText('Or type the amount'));
      await user.click(screen.getByRole('button', { name: 'Done' }));

      expect(notify.error).toHaveBeenCalledWith('Please enter a valid quantity');
      expect(screen.getByTestId('dialog')).toBeInTheDocument();
      expect(update).not.toHaveBeenCalled();
    });

    it('closes dialog when cancel clicked', async () => {
      const user = userEvent.setup();
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await openSheet(user);
      expect(screen.getByText('Adjust quantity')).toBeInTheDocument();

      await user.click(screen.getByText('Close Dialog'));

      await waitFor(() => {
        expect(screen.queryByText('Adjust quantity')).not.toBeInTheDocument();
      });
    });
  });

  describe('Quick Adjust', () => {
    it('decrements quantity by 1 when - button clicked', async () => {
      const user = userEvent.setup();
      const { update } = mockSave();

      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Decrease quantity of Rice' }));

      await waitFor(() => {
        expect(update).toHaveBeenCalledWith({
          quantity: 49, // 50 - 1
        });
      });

      await waitFor(() => expect(mockRouter.refresh).toHaveBeenCalled());
    });

    it('increments quantity by 1 when + button clicked, without opening the dialog', async () => {
      const user = userEvent.setup();
      const { update } = mockSave();

      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Increase quantity of Rice' }));

      await waitFor(() => expect(update).toHaveBeenCalledWith({ quantity: 51 }));
      expect(screen.queryByTestId('dialog')).not.toBeInTheDocument();
    });

    it('shows the new quantity before the save finishes', async () => {
      const user = userEvent.setup();
      let finish;
      const eq = jest.fn(() => new Promise((resolve) => { finish = resolve; }));
      mockSupabase.from.mockReturnValue({ update: jest.fn(() => ({ eq })) });

      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Decrease quantity of Rice' }));
      expect(shownQuantity('Rice')).toHaveTextContent('49');
      expect(mockRouter.refresh).not.toHaveBeenCalled();

      await act(async () => finish({ error: null }));
      expect(mockRouter.refresh).toHaveBeenCalled();
      expect(notify.error).not.toHaveBeenCalled();
    });

    it('puts the quantity back and says so when the save fails', async () => {
      const user = userEvent.setup();
      mockSave({ error: { message: 'Failed' } });

      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Increase quantity of Rice' }));

      await waitFor(() =>
        expect(notify.error).toHaveBeenCalledWith("Couldn't update Rice. Please try again.")
      );
      expect(shownQuantity('Rice')).toHaveTextContent('50');
      expect(mockRouter.refresh).not.toHaveBeenCalled();
    });

    it('updates the status as the quantity changes', async () => {
      const user = userEvent.setup();
      mockSave();
      const lastOne = { ...sampleProducts[1], quantity: 1 };

      render(<HomeClient products={[lastOne]} categories={sampleCategories} />);
      expect(screen.getByText('Low stock')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Decrease quantity of Sugar' }));
      expect(screen.getByText('Out of stock')).toBeInTheDocument();
      expect(screen.getByText('Sugar').closest('li')).toHaveAttribute('data-stock', 'out');
    });

    it('does not decrement when quantity is zero', async () => {
      const { update } = mockSave();

      const zeroProduct = {
        ...sampleProducts[1],
        quantity: 0,
        id: 999, // unique id to avoid confusion
        name: 'Zero Item',
      };
      render(<HomeClient products={[sampleProducts[0], zeroProduct]} categories={sampleCategories} />);

      expect(screen.getByRole('button', { name: 'Decrease quantity of Zero Item' })).toBeDisabled();
      expect(update).not.toHaveBeenCalled();
    });
  });

  describe('Pull to refresh', () => {
    it('refreshes once pulled far enough and released', () => {
      const { container } = render(
        <HomeClient products={sampleProducts} categories={sampleCategories} />
      );
      const page = container.firstChild;

      fireEvent.touchStart(page, { touches: [{ clientY: 0 }] });
      fireEvent.touchMove(page, { touches: [{ clientY: 40 }] });
      expect(screen.getByText('Pull to refresh')).toBeInTheDocument();

      fireEvent.touchMove(page, { touches: [{ clientY: 120 }] });
      expect(screen.getByText('Release to refresh')).toBeInTheDocument();

      fireEvent.touchEnd(page);
      expect(mockRouter.refresh).toHaveBeenCalled();
    });

    it('does nothing for a short pull', () => {
      const { container } = render(
        <HomeClient products={sampleProducts} categories={sampleCategories} />
      );
      const page = container.firstChild;

      fireEvent.touchStart(page, { touches: [{ clientY: 0 }] });
      fireEvent.touchMove(page, { touches: [{ clientY: 40 }] });
      fireEvent.touchEnd(page);

      expect(mockRouter.refresh).not.toHaveBeenCalled();
      expect(screen.queryByText('Pull to refresh')).not.toBeInTheDocument();
    });
  });

  describe('Sort', () => {
    it('renders sort dropdown', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);
      expect(screen.getByRole('combobox', { name: 'Sort items' })).toBeInTheDocument();
      expect(screen.getByText('Name A–Z')).toBeInTheDocument();
    });

    it('sorts products by quantity ascending', async () => {
      const user = userEvent.setup();
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      await user.selectOptions(screen.getByRole('combobox'), 'qty-asc');

      const names = screen.getAllByText(/^(Sugar|Rice)$/);
      expect(names[0]).toHaveTextContent('Sugar') // qty 5
      expect(names[1]).toHaveTextContent('Rice')  // qty 50
    });
  });

  describe('Low Stock Highlighting', () => {
    it('marks low stock items', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      const sugarRow = screen.getByText('Sugar').closest('[data-stock]');
      expect(sugarRow).toHaveAttribute('data-stock', 'low');
      expect(within(sugarRow).getByText('Low stock')).toBeInTheDocument();
      expect(shownQuantity('Sugar')).toHaveClass('text-warning');
    });

    it('marks well-stocked items as ok, with no status pill', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      const riceRow = screen.getByText('Rice').closest('[data-stock]');
      expect(riceRow).toHaveAttribute('data-stock', 'ok');
      expect(within(riceRow).queryByText(/stock/i)).not.toBeInTheDocument();
      expect(shownQuantity('Rice')).not.toHaveClass('text-warning');
    });
  });

  describe('Emergency kit', () => {
    const kitProducts = [
      ...sampleProducts,
      { id: 3, name: 'Candles', quantity: 0, low_stock_threshold: 6, categories: { name: 'Emergency' }, units: { name: 'pcs' } },
      { id: 4, name: 'Bottled water', quantity: 18, low_stock_threshold: 12, categories: { name: 'Emergency' }, units: { name: 'bottles' } },
    ];
    const kitCategories = [...sampleCategories, { name: 'Emergency' }];

    it('puts the emergency category right after All', () => {
      render(<HomeClient products={kitProducts} categories={kitCategories} />);
      // Chips are the buttons with a pressed state, in screen order
      const names = screen
        .getAllByRole('button')
        .filter((b) => b.hasAttribute('aria-pressed'))
        .map((b) => b.textContent);
      expect(names).toHaveLength(4);
      expect(names[0]).toMatch(/^All/);
      expect(names[1]).toMatch(/^Emergency/);
      expect(screen.getByRole('button', { name: /^Emergency.*1 item to restock$/ })).toBeInTheDocument();
    });

    it('sums up the kit when its category is picked', async () => {
      const user = userEvent.setup();
      render(<HomeClient products={kitProducts} categories={kitCategories} />);
      expect(screen.queryByText(/ready for the rains/)).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /^Emergency/ }));
      const summary = screen.getByText(/ready for the rains/);
      expect(summary).toHaveTextContent('1 of 2 ready for the rains');
      // With the season line for whatever today is
      expect(summary.parentElement).toHaveTextContent(/rainy season/i);
    });
  });

  describe('Local weather', () => {
    afterEach(() => useLocalWeather.mockImplementation(() => mockWeatherOff));

    const turnOn = (kind, alert) =>
      useLocalWeather.mockReturnValue({
        enabled: true,
        status: 'ready',
        weather: sampleWeather(kind, Date.now()),
        alert,
      });
    const bitbit = () => screen.getByRole('button', { name: /Get a tip/ });

    it('shows no weather while it is off', () => {
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);
      expect(screen.queryByText(/Weather near you/)).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /Open-Meteo/ })).not.toBeInTheDocument();
      expect(bitbit()).not.toHaveClass('motion-safe:animate-bob');
    });

    it('shows the weather under the title, with an alert and a tip from Bitbit', async () => {
      const user = userEvent.setup();
      turnOn('raining', { kind: 'raining', inHours: 0 });
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);

      expect(screen.getByText('Weather near you: Rain, 26 degrees.')).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Weather alert' })).toHaveTextContent(
        "It's raining near you"
      );
      // Bitbit bobs in the rain, and the second tip is about it
      expect(bitbit()).toHaveClass('motion-safe:animate-bob');
      await user.click(bitbit());
      await user.click(bitbit());
      expect(screen.getByText("It's raining near you. Good day to cook from the pantry.")).toBeInTheDocument();
    });

    it("doesn't bob for rain that's only forecast", () => {
      turnOn('rain-soon', { kind: 'rain-soon', inHours: 2 });
      render(<HomeClient products={sampleProducts} categories={sampleCategories} />);
      expect(screen.getByText(/Weather near you: Cloudy/)).toBeInTheDocument();
      expect(bitbit()).not.toHaveClass('motion-safe:animate-bob');
    });
  });
});
