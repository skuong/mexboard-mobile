import type { Clip } from '@/features/clipboard/clip';
import { useDeviceName } from '@/features/devices/hooks/use-device-name';

/**
 * Where the clip came from, as shown under it: "From Workstation", "Sent from phone" or
 * "Saved on this phone".
 */
export function useClipSourceLabel(clip: Clip): string {
	const senderName = useDeviceName(clip.fromDeviceId);
	switch (clip.direction) {
		case 'received':
			return `From ${senderName}`;
		case 'sent':
			return 'Sent from phone';
		case 'saved':
			return 'Saved on this phone';
	}
}
