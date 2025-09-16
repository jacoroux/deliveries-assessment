import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeliveriesList from '../DeliveriesList';
import { IDelivery } from '../../data/sampleDeliveries';

const mockDeliveries: IDelivery[] = [
  { id: 1, step_number: 1, label: "Order placed", progress: "pending", time: null },
  { id: 2, step_number: 2, label: "Packed", progress: "pending", time: null },
  { id: 3, step_number: 3, label: "Out for delivery", progress: "pending", time: null },
  { id: 4, step_number: 4, label: "Delivered", progress: "pending", time: null }
];

describe('DeliveriesList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders all delivery items', () => {
    render(<DeliveriesList initialDeliveries={mockDeliveries} />);
    
    expect(screen.getByText('Order placed')).toBeInTheDocument();
    expect(screen.getByText('Packed')).toBeInTheDocument();
    expect(screen.getByText('Out for delivery')).toBeInTheDocument();
    expect(screen.getByText('Delivered')).toBeInTheDocument();
  });

  test('filters deliveries correctly', async () => {
    render(<DeliveriesList initialDeliveries={mockDeliveries} />);
    
    const filterSelect = screen.getByLabelText('Filter deliveries');
    
    await userEvent.selectOptions(filterSelect, 'pending');
    expect(screen.getAllByText(/Step:/)).toHaveLength(4);
    
    await userEvent.selectOptions(filterSelect, 'done');
    expect(screen.queryByText(/Step:/)).not.toBeInTheDocument();
  });

  test('enforces sequential progression', async () => {
    render(<DeliveriesList initialDeliveries={mockDeliveries} />);
    
    // Try to mark step 2 as current (should be disabled)
    const step2CurrentRadio = screen.getByDisplayValue('current');
    expect(step2CurrentRadio).toBeDisabled();
    
    // Mark step 1 as done first
    const step1DoneRadio = screen.getAllByDisplayValue('done')[0];
    await userEvent.click(step1DoneRadio);
    
    // Now step 2 current should be enabled
    const step2CurrentRadioAfter = screen.getAllByDisplayValue('current')[1];
    expect(step2CurrentRadioAfter).toBeEnabled();
  });

  test('sets timestamp when marking step as done', async () => {
    render(<DeliveriesList initialDeliveries={mockDeliveries} />);
    
    const step1DoneRadio = screen.getAllByDisplayValue('done')[0];
    await userEvent.click(step1DoneRadio);
    
    await waitFor(() => {
      expect(screen.getByText(/\d{1,2}\/\d{1,2}\/\d{4}/)).toBeInTheDocument();
    });
  });

  test('resets later steps when earlier step is changed', async () => {
    const modifiedDeliveries = [
      { ...mockDeliveries[0], progress: "done", time: "2025-09-16T10:00:00.000Z" },
      { ...mockDeliveries[1], progress: "done", time: "2025-09-16T11:00:00.000Z" },
      { ...mockDeliveries[2], progress: "current", time: null },
      { ...mockDeliveries[3], progress: "pending", time: null }
    ];
    
    render(<DeliveriesList initialDeliveries={modifiedDeliveries} />);
    
    // Change step 1 back to pending
    const step1PendingRadio = screen.getAllByDisplayValue('pending')[0];
    await userEvent.click(step1PendingRadio);
    
    // Step 2 and 3 should be reset to pending
    const step2Radio = screen.getAllByDisplayValue('pending')[1];
    const step3Radio = screen.getAllByDisplayValue('pending')[2];
    
    expect(step2Radio).toBeChecked();
    expect(step3Radio).toBeChecked();
  });

  test('shows finished banner when all steps are done', async () => {
    render(<DeliveriesList initialDeliveries={mockDeliveries} />);
    
    // Mark all steps as done sequentially
    const doneRadios = screen.getAllByDisplayValue('done');
    
    for (let i = 0; i < doneRadios.length; i++) {
      await userEvent.click(doneRadios[i]);
    }
    
    await waitFor(() => {
      expect(screen.getByText('🎉 Finished!')).toBeInTheDocument();
      expect(screen.getByText('Start Over')).toBeInTheDocument();
    });
  });

  test('start over functionality resets all deliveries', async () => {
    const allDoneDeliveries = mockDeliveries.map(d => ({ 
      ...d, 
      progress: "done", 
      time: "2025-09-16T10:00:00.000Z" 
    }));
    
    render(<DeliveriesList initialDeliveries={allDoneDeliveries} />);
    
    const startOverButton = screen.getByText('Start Over');
    await userEvent.click(startOverButton);
    
    await waitFor(() => {
      expect(screen.queryByText('🎉 Finished!')).not.toBeInTheDocument();
      const pendingRadios = screen.getAllByDisplayValue('pending');
      pendingRadios.forEach(radio => expect(radio).toBeChecked());
    });
  });

  test('handles invalid progress values gracefully', () => {
    const invalidDeliveries = [
      { ...mockDeliveries[0], progress: "invalid-status" as any }
    ];
    
    render(<DeliveriesList initialDeliveries={invalidDeliveries} />);
    
    // Should default to pending
    const pendingRadio = screen.getByDisplayValue('pending');
    expect(pendingRadio).toBeChecked();
  });

  test('accessibility: provides helpful tooltips for disabled controls', () => {
    render(<DeliveriesList initialDeliveries={mockDeliveries} />);
    
    const disabledCurrentRadio = screen.getAllByDisplayValue('current')[1];
    expect(disabledCurrentRadio).toHaveAttribute('title', 'Complete previous step first');
  });
});
