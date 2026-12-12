import type { Clip } from '@/features/clipboard/clip';
import { useDeviceName } from '@/features/devices/hooks/use-device-name';

/** Where the clip came from, as shown under it: "From Workstation" or "Sent from phone". */
export function useClipSourceLabel(clip: Clip): string {
	const senderName = useDeviceName(clip.fromDeviceId);
	return clip.direction === 'received' ? `From ${senderName}` : 'Sent from phone';
}
