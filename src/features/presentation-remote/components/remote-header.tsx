import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { IconButton } from '@/components/icon-button';

type RemoteHeaderProps = {
	title: string;
	/** Like "Remote for ThinkPad". */
	subtitle: string;
	/** The presenter's timer, such as "4:12", or null when nothing is presenting. */
	elapsed: string | null;
};

export function RemoteHeader({ title, subtitle, elapsed }: RemoteHeaderProps) {
	return (
		<View className="flex-row items-center gap-2 px-5 pb-3 pt-2">
			<IconButton
				icon={ChevronLeft}
				shape="circle"
				accessibilityLabel="Back"
				onPress={router.back}
			/>
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-[17px] font-semibold text-foreground">
					{title}
				</Text>
				<Text numberOfLines={1} className="text-[13px] text-muted">
					{subtitle}
				</Text>
			</View>
			{elapsed && (
				<Text
					accessibilityLabel={`Time presenting ${elapsed}`}
					className="text-[26px] font-semibold text-foreground"
					style={{ fontVariant: ['tabular-nums'] }}
				>
					{elapsed}
				</Text>
			)}
		</View>
	);
}
