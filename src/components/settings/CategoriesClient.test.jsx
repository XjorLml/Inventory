import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoriesClient from './CategoriesClient';

// Mock dependencies
jest.mock('@/lib/supabase/client', () => ({
  createSupabaseClient: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({
    refresh: jest.fn(),
  })),
}));

jest.mock('sonner', () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
  },
}));

jest.mock('@/components/ui/FormDialog', () => ({
  FormDialog: ({ children, ...props }) => (
    <div data-testid="form-dialog" data-open={props.open} hidden={!props.open}>
      <h2>{props.title}</h2>
      <button onClick={props.onSubmit}>{props.submitLabel}</button>
      <button onClick={props.onOpenChange}>Close</button>
      {children}
    </div>
  ),
}));

jest.mock('@/components/ui/ConfirmDialog', () => ({
  ConfirmDialog: ({ children, ...props }) => (
    <div data-testid="confirm-dialog" data-open={props.open}>
      <h2>{props.title}</h2>
      <p>{props.description}</p>
      <button onClick={props.onConfirm}>Confirm</button>
      <button onClick={props.onOpenChange}>Cancel</button>
    </div>
  ),
}));

import { toast } from 'sonner';
import { createSupabaseClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

describe('CategoriesClient CRUD Operations', () => {
  const mockSupabase = {
    from: jest.fn(),
    auth: {
      getUser: jest.fn(() => Promise.resolve({ data: { user: { id: 'user-1' } } })),
    },
  };
  const mockRouter = { refresh: jest.fn() };

  const sampleCategories = [
    { id: 1, name: 'Grains' },
    { id: 2, name: 'Sweeteners' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    createSupabaseClient.mockReturnValue(mockSupabase);
    useRouter.mockReturnValue(mockRouter);
    jest.spyOn(mockSupabase, 'from').mockReturnValue(mockSupabase);
  });

  describe('Render', () => {
    it('renders categories list correctly', () => {
      render(<CategoriesClient categories={sampleCategories} />);

      expect(screen.getByText('Grains')).toBeInTheDocument();
      expect(screen.getByText('Sweeteners')).toBeInTheDocument();
    });

    it('marks an emergency category as the typhoon kit', () => {
      render(<CategoriesClient categories={[...sampleCategories, { id: 3, name: 'Emergency' }]} />);

      const note = 'Typhoon kit. Bitbit watches it all year.';
      expect(screen.getByText('Emergency').closest('li')).toHaveTextContent(note);
      expect(screen.getAllByText(note)).toHaveLength(1);
    });

    it('shows empty state when no categories', () => {
      render(<CategoriesClient categories={[]} />);

      expect(screen.getByText('No categories yet')).toBeInTheDocument();
    });

    it('titles the page with an h1, or an h2 when embedded in Settings', () => {
      const { rerender } = render(<CategoriesClient categories={sampleCategories} />);
      expect(screen.getByRole('heading', { level: 1, name: 'Categories' })).toBeInTheDocument();

      rerender(<CategoriesClient categories={sampleCategories} titleAs="h2" />);
      expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: 'Categories' })).toBeInTheDocument();
    });

    it('displays category count badge', () => {
      render(<CategoriesClient categories={sampleCategories} />);
      expect(screen.getByText('2 categories')).toBeInTheDocument();
    });
  });

  describe('Empty state and form', () => {
    it('offers to add the first category from the empty state', async () => {
      const user = userEvent.setup();
      render(<CategoriesClient categories={[]} />);

      // The header's add button only comes with a list
      expect(screen.queryByRole('button', { name: 'Add category' })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Add a category' }));
      expect(screen.getByTestId('form-dialog')).toHaveAttribute('data-open', 'true');
    });

    it('labels the name field', () => {
      render(<CategoriesClient categories={sampleCategories} />);
      expect(screen.getByLabelText('Name')).toHaveAttribute('placeholder', 'Category name');
    });

    it('names each row action after its category', () => {
      render(<CategoriesClient categories={sampleCategories} />);
      expect(screen.getByRole('button', { name: 'Edit Grains' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Delete Grains' })).toBeInTheDocument();
    });
  });

  describe('Create Operation', () => {
    it('opens add dialog when the add button is clicked', async () => {
      const user = userEvent.setup();
      render(<CategoriesClient categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Add category' }));
      expect(screen.getByTestId('form-dialog')).toHaveAttribute('data-open', 'true');
      expect(within(screen.getByTestId('form-dialog')).getByRole('button', { name: 'Add category' })).toBeInTheDocument();
    });

    it('creates a new category successfully', async () => {
      const user = userEvent.setup();
      const mockInsert = jest.fn(() => Promise.resolve({ error: null }));
      mockSupabase.from.mockReturnValue({
        insert: mockInsert,
      });

      render(<CategoriesClient categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Add category' }));
      await user.type(screen.getByPlaceholderText('Category name'), 'Beverages');
      await user.click(within(screen.getByTestId('form-dialog')).getByRole('button', { name: 'Add category' }));

      await waitFor(() => {
        expect(mockInsert).toHaveBeenCalledWith({ name: 'Beverages', user_id: 'user-1' });
      });

      expect(mockRouter.refresh).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('Category added');
    });

    it('shows error on create failure', async () => {
      const user = userEvent.setup();
      const mockInsert = jest.fn(() => Promise.resolve({ error: { message: 'Failed' } }));
      mockSupabase.from.mockReturnValue({
        insert: mockInsert,
      });

      render(<CategoriesClient categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Add category' }));
      await user.type(screen.getByPlaceholderText('Category name'), 'Test');
      await user.click(within(screen.getByTestId('form-dialog')).getByRole('button', { name: 'Add category' }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Operation failed');
      });
    });
  });

  describe('Update Operation', () => {
    it('opens edit dialog with category data', async () => {
      const user = userEvent.setup();
      render(<CategoriesClient categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Edit Grains' }));
      expect(screen.getByText('Edit category')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Category name')).toHaveValue('Grains');
    });

    it('updates category successfully', async () => {
      const user = userEvent.setup();
      const mockUpdate = jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ error: null }))
      }));
      mockSupabase.from.mockReturnValue({
        update: mockUpdate,
      });

      render(<CategoriesClient categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Edit Grains' }));
      await user.clear(screen.getByPlaceholderText('Category name'));
      await user.type(screen.getByPlaceholderText('Category name'), 'Updated Grains');
      await user.click(screen.getByText('Save changes'));

      await waitFor(() => {
        expect(mockUpdate).toHaveBeenCalledWith({
          name: 'Updated Grains',
        });
        // eq should be chained after update
        expect(mockSupabase.from).toHaveBeenCalledWith('categories');
      });

      expect(mockRouter.refresh).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('Category updated');
    });
  });

  describe('Delete Operation', () => {
    it('opens delete confirmation dialog', async () => {
      const user = userEvent.setup();
      render(<CategoriesClient categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Delete Grains' }));
      expect(screen.getByTestId('confirm-dialog')).toHaveAttribute('data-open', 'true');
      expect(screen.getByText('Delete category')).toBeInTheDocument();
      expect(screen.getByText(/Are you sure you want to delete "Grains"/)).toBeInTheDocument();
    });

    it('deletes category successfully', async () => {
      const user = userEvent.setup();
      const mockDelete = jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ error: null }))
      }));
      mockSupabase.from.mockReturnValue({
        delete: mockDelete,
      });

      render(<CategoriesClient categories={sampleCategories} />);

      await user.click(screen.getByRole('button', { name: 'Delete Grains' }));
      await user.click(screen.getByText('Confirm'));

      await waitFor(() => {
        expect(mockDelete).toHaveBeenCalled();
      });

      expect(mockRouter.refresh).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('Category deleted');
    });
  });
});
