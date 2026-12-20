import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LaserPadPlace } from './lib/laser-pad-place';

type RemoteLayoutState = {
	/** Where the laser pad sits next to Back and Next; kept on this phone. */
	laserPadPlace: LaserPadPlace;
	setLaserPadPlace: (place: LaserPadPlace) => void;
};

export const useRemoteLayoutStore = create<RemoteLayoutState>()(
	persist(
		(set) => ({
			laserPadPlace: 'above',
			setLaserPadPlace: (place) => set({ laserPadPlace: place }),
		}),
		{
			name: 'mexboard-remote-layout',
			storage: createJSONStorage(() => Storage),
		},
	),
);
