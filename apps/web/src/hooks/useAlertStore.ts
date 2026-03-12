import { create } from 'zustand';

type AlertType = 'error' | 'info' | 'success' | 'warning';

interface AlertState {
  isOpen: boolean;
  title: string;
  description: string;
  type: AlertType;
  actionLabel: string;
  cancelLabel?: string;
  onAction?: () => void;
  onCancel?: () => void;
  showAlert: (params: {
    title: string;
    description: string;
    type?: AlertType;
    actionLabel?: string;
    cancelLabel?: string;
    onAction?: () => void;
    onCancel?: () => void;
  }) => void;
  hideAlert: () => void;
}

export const useAlertStore = create<AlertState>((set) => ({
  isOpen: false,
  title: '',
  description: '',
  type: 'error',
  actionLabel: 'OK',
  cancelLabel: undefined,
  onAction: undefined,
  onCancel: undefined,
  showAlert: ({ title, description, type = 'error', actionLabel = 'OK', cancelLabel, onAction, onCancel }) =>
    set({
      isOpen: true,
      title,
      description,
      type,
      actionLabel,
      cancelLabel,
      onAction,
      onCancel,
    }),
  hideAlert: () => set({ isOpen: false }),
}));
