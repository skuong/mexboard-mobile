import { ClipboardPaste } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

export function InboxEmptyState({ isSearching }: { isSearching: boolean }) {
	const colors = useThemeColors();

	return (
		<View className="items-center px-8 pt-16">
			<View className="mb-4 size-14 items-center justify-center rounded-2xl border border-border bg-surface">
				<ClipboardPaste size={24} strokeWidth={1.6} color={colors.muted} />
			</View>
			<Text className="text-center text-[17px] font-semibold text-foreground">
				{isSearching ? 'No matching clips' : 'Nothing here yet'}
			</Text>
			<Text className="mt-1.5 text-center text-[15px] leading-[22px] text-muted">
				{isSearching
					? 'Try a different search.'
					: 'Copy something on your desktop with sync turned on. It will appear here.'}
			</Text>
		</View>
	);
}
