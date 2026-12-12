import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'system' | 'light' | 'dark';

type SettingsState = {
	autoCopyIncomingClips: boolean;
	hapticsEnabled: boolean;
	themePreference: ThemePreference;
	setAutoCopyIncomingClips: (enabled: boolean) => void;
	setHapticsEnabled: (enabled: boolean) => void;
	setThemePreference: (preference: ThemePreference) => void;
};

export const useSettingsStore = create<SettingsState>()(
	persist(
		(set) => ({
			autoCopyIncomingClips: true,
			hapticsEnabled: true,
			themePreference: 'system',
			setAutoCopyIncomingClips: (enabled) => set({ autoCopyIncomingClips: enabled }),
			setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),
			setThemePreference: (preference) => set({ themePreference: preference }),
		}),
		{
			name: 'mexboard-settings',
			storage: createJSONStorage(() => Storage),
		},
	),
);
