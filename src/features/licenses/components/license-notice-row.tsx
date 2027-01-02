import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { describeOtherNames, titleOf } from '@/features/licenses/lib/license-notices';
import type { LicenseNotice } from '@/features/licenses/license-notice';
import { useThemeColors } from '@/theme/use-theme-colors';

export function LicenseNoticeRow({ notice }: { notice: LicenseNotice }) {
	const colors = useThemeColors();
	const title = titleOf(notice);
	const otherNames = describeOtherNames(notice);

	return (
		<Pressable
			onPress={() => router.push({ pathname: '/licenses/[title]', params: { title } })}
			accessibilityRole="button"
			className="min-h-13 flex-row items-center gap-3 px-3.5 py-2 active:bg-surface-strong"
		>
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-[15px] text-foreground">
					{title}
				</Text>
				{otherNames && (
					<Text numberOfLines={1} className="text-[13px] text-muted">
						{otherNames}
					</Text>
				)}
			</View>
			<Text className="text-[13px] text-muted">{notice.license}</Text>
			<ChevronRight size={17} strokeWidth={1.8} color={colors.muted} />
		</Pressable>
	);
}
