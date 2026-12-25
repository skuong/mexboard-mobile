import { ClipboardPaste } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import { useThemeColors } from '@/theme/use-theme-colors';

function describeEmptyInbox(isSearching: boolean, isSignedIn: boolean) {
	if (isSearching) return { title: 'No matching clips', text: 'Try a different search.' };
	if (isSignedIn) {
		return {
			title: 'Nothing here yet',
			text: 'Copy something on your desktop with sync turned on. It will appear here.',
		};
	}
	return {
		title: 'Keep what you copy',
		text: 'Copy some text in any app, then tap Save. It stays on this phone, ready to paste again.\n\nClips from your computer arrive here too, once you sign in.',
	};
}

export function InboxEmptyState({ isSearching }: { isSearching: boolean }) {
	const colors = useThemeColors();
	const { title, text } = describeEmptyInbox(isSearching, useIsSignedIn());

	return (
		<View className="items-center px-8 pt-16">
			<View className="mb-4 size-14 items-center justify-center rounded-2xl border border-border bg-surface">
				<ClipboardPaste size={24} strokeWidth={1.6} color={colors.muted} />
			</View>
			<Text className="text-center text-[17px] font-semibold text-foreground">{title}</Text>
			<Text className="mt-1.5 text-center text-[15px] leading-[22px] text-muted">{text}</Text>
		</View>
	);
}
