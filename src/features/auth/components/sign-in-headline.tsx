import { Text, View } from 'react-native';
import type { SignInReason } from '@/features/auth/lib/open-sign-in';
import { useClipStore } from '@/features/clipboard/clip-store';

/** What signing in is for, and what it does with the clips already on this phone. */
export function SignInHeadline({ reason }: { reason?: SignInReason }) {
	const hasClips = useClipStore((state) => state.clips.length > 0);
	const isForSending = reason === 'send';

	return (
		<View>
			<Text className="text-[40px] font-semibold leading-[42px] tracking-tighter text-foreground">
				{isForSending ? 'Sign in to send it.' : 'Everything you copy, now in your pocket.'}
			</Text>
			<Text className="mt-3.5 text-base leading-6 text-muted">
				{isForSending
					? "It goes to the devices on your account. You'll come straight back to what you were sending."
					: 'Clips from your desktop land here, ready to paste.'}
			</Text>
			{hasClips && (
				<Text className="mt-2 text-base leading-6 text-muted">
					Clips you saved on this phone stay here until you send them.
				</Text>
			)}
		</View>
	);
}
