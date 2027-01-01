import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import type { Clip } from '@/features/clipboard/clip';
import { useDeviceName } from '@/features/devices/hooks/use-device-name';

export function useClipSourceLabel(clip: Clip): string {
	const isSignedIn = useIsSignedIn();
	const senderName = useDeviceName(clip.fromDeviceId);
	switch (clip.direction) {
		case 'received':
			return isSignedIn ? `From ${senderName}` : 'From another device';
		case 'sent':
			return 'Sent from phone';
		case 'saved':
			return 'Saved on this phone';
	}
}
