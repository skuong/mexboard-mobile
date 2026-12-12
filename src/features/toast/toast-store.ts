import { create } from 'zustand';

const TOAST_DURATION_MS = 3000;

export type Toast = {
	title: string;
	message?: string;
	action?: { label: string; onPress: () => void };
};

type ToastState = {
	toast: Toast | null;
	showToast: (toast: Toast) => void;
	dismissToast: () => void;
};

let dismissTimer: ReturnType<typeof setTimeout> | undefined;

export const useToastStore = create<ToastState>()((set) => ({
	toast: null,
	showToast: (toast) => {
		clearTimeout(dismissTimer);
		set({ toast });
		dismissTimer = setTimeout(() => set({ toast: null }), TOAST_DURATION_MS);
	},
	dismissToast: () => {
		clearTimeout(dismissTimer);
		set({ toast: null });
	},
}));
