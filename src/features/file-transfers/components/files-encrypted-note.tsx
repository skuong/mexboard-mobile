import { Lock } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

/** What happens to sent files: sealed on the phone, kept on the server for a short time. */
export function FilesEncryptedNote() {
	const colors = useThemeColors();

	return (
		<View className="mt-5 flex-row gap-2.5 rounded-2xl border border-border p-3.5">
			<Lock size={15} strokeWidth={1.9} color={colors.muted} />
			<Text className="flex-1 text-[13px] leading-5 text-muted">
				Encrypted on this phone before it leaves. The server keeps it for 3 days, or until every
				device has it.
			</Text>
		</View>
	);
}
