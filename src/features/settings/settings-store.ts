import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'system' | 'light' | 'dark';

type SettingsState = {
	autoCopyIncomingClips: boolean;
	hapticsEnabled: boolean;
	/** Push notifications for clips that arrive while the app is closed. */
	notificationsEnabled: boolean;
	/** Whether those notifications show the clip's text. Off by default for privacy. */
	showClipInNotifications: boolean;
	themePreference: ThemePreference;
	/** Download files of AUTO_DOWNLOAD_MAX_SIZE or less as soon as they arrive. */
	autoDownloadSmallFiles: boolean;
	shareFilesDirectly: boolean;
	setAutoCopyIncomingClips: (enabled: boolean) => void;
	setHapticsEnabled: (enabled: boolean) => void;
	setNotificationsEnabled: (enabled: boolean) => void;
	setShowClipInNotifications: (enabled: boolean) => void;
	setThemePreference: (preference: ThemePreference) => void;
	setAutoDownloadSmallFiles: (enabled: boolean) => void;
	setShareFilesDirectly: (enabled: boolean) => void;
};

/** From app versions up to 1.3.0, where the setting only covered sending. */
type Version0Settings = { sendFilesDirectly?: boolean };

export const useSettingsStore = create<SettingsState>()(
	persist(
		(set) => ({
			autoCopyIncomingClips: true,
			hapticsEnabled: true,
			notificationsEnabled: false,
			showClipInNotifications: false,
			themePreference: 'system',
			autoDownloadSmallFiles: true,
			shareFilesDirectly: true,
			setAutoCopyIncomingClips: (enabled) => set({ autoCopyIncomingClips: enabled }),
			setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),
			setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
			setShowClipInNotifications: (enabled) => set({ showClipInNotifications: enabled }),
			setThemePreference: (preference) => set({ themePreference: preference }),
			setAutoDownloadSmallFiles: (enabled) => set({ autoDownloadSmallFiles: enabled }),
			setShareFilesDirectly: (enabled) => set({ shareFilesDirectly: enabled }),
		}),
		{
			name: 'mexboard-settings',
			storage: createJSONStorage(() => Storage),
			version: 1,
			migrate: (saved) => {
				const { sendFilesDirectly = true, ...settings } = saved as Version0Settings;
				return { ...settings, shareFilesDirectly: sendFilesDirectly } as SettingsState;
			},
		},
	),
);
