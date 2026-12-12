import { act, renderHook, waitFor } from '@testing-library/react';
import { useOptimisticQuantities } from './useOptimisticQuantities';

const rice = { id: 1, name: 'Rice', quantity: 5 };

// save() calls that wait until the test settles them
function controlledSave() {
  const calls = [];
  const save = jest.fn(
    (id, quantity) => new Promise((resolve) => calls.push({ id, quantity, resolve })),
  );
  return { save, calls };
}

function setup(save, products = [rice]) {
  const onError = jest.fn();
  const onSaved = jest.fn();
  const hook = renderHook(
    ({ products }) => useOptimisticQuantities(products, save, { onError, onSaved }),
    { initialProps: { products } },
  );
  return { ...hook, onError, onSaved };
}

describe('useOptimisticQuantities', () => {
  it('shows the server quantity until something changes it', () => {
    const { result } = setup(jest.fn());
    expect(result.current.quantityOf(rice)).toBe(5);
  });

  it('shows a new quantity at once, then saves it and reports success', async () => {
    const save = jest.fn(() => Promise.resolve({ error: null }));
    const { result, onSaved, onError } = setup(save);

    act(() => result.current.setQuantity(rice, 6));
    expect(result.current.quantityOf(rice)).toBe(6);

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(save).toHaveBeenCalledWith(1, 6);
    expect(onError).not.toHaveBeenCalled();
  });

  it('saves quick taps for one item one at a time, in tap order', async () => {
    const { save, calls } = controlledSave();
    const { result, onSaved } = setup(save);

    act(() => result.current.setQuantity(rice, 6));
    act(() => result.current.setQuantity(rice, 7));
    expect(result.current.quantityOf(rice)).toBe(7);

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(calls[0].quantity).toBe(6);

    await act(async () => calls[0].resolve({ error: null }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect(calls[1].quantity).toBe(7);
    // Only the last save in the queue triggers a refresh
    expect(onSaved).not.toHaveBeenCalled();

    await act(async () => calls[1].resolve({ error: null }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(result.current.quantityOf(rice)).toBe(7);
  });

  it('rolls back, drops the queued taps and reports a failed save once', async () => {
    const { save, calls } = controlledSave();
    const { result, onError, onSaved } = setup(save);

    act(() => result.current.setQuantity(rice, 6));
    act(() => result.current.setQuantity(rice, 7));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));

    const error = { message: 'Failed' };
    await act(async () => calls[0].resolve({ error }));

    await waitFor(() => expect(onError).toHaveBeenCalledWith(rice, error));
    expect(result.current.quantityOf(rice)).toBe(5);
    await act(async () => {});
    expect(save).toHaveBeenCalledTimes(1); // the queued 7 was never sent
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('treats a save that throws like one that fails', async () => {
    const save = jest.fn(() => Promise.reject(new Error('offline')));
    const { result, onError } = setup(save);

    act(() => result.current.setQuantity(rice, 6));

    await waitFor(() => expect(onError).toHaveBeenCalledWith(rice, expect.any(Error)));
    expect(result.current.quantityOf(rice)).toBe(5);
  });

  it('can save again after a failure', async () => {
    const save = jest
      .fn()
      .mockResolvedValueOnce({ error: { message: 'Failed' } })
      .mockResolvedValueOnce({ error: null });
    const { result, onError, onSaved } = setup(save);

    act(() => result.current.setQuantity(rice, 6));
    await waitFor(() => expect(onError).toHaveBeenCalled());

    act(() => result.current.setQuantity(rice, 4));
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(save).toHaveBeenLastCalledWith(1, 4);
    expect(result.current.quantityOf(rice)).toBe(4);
  });

  it('keeps a saved value until fresh products arrive, then shows the server', async () => {
    const save = jest.fn(() => Promise.resolve({ error: null }));
    const { result, rerender, onSaved } = setup(save);

    act(() => result.current.setQuantity(rice, 6));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(result.current.quantityOf(rice)).toBe(6);

    // Someone else changed it in the meantime: the server wins
    const fresh = { ...rice, quantity: 9 };
    rerender({ products: [fresh] });
    expect(result.current.quantityOf(fresh)).toBe(9);
  });

  it('keeps a value that is still saving when fresh products arrive', async () => {
    const { save, calls } = controlledSave();
    const { result, rerender } = setup(save);

    act(() => result.current.setQuantity(rice, 6));
    rerender({ products: [{ ...rice }] }); // a refresh from before the tap
    expect(result.current.quantityOf(rice)).toBe(6);

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    await act(async () => calls[0].resolve({ error: null }));
  });
});
