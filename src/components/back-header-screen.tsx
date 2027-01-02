import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from '@/components/icon-button';
import { useThemeColors } from '@/theme/use-theme-colors';

type BackHeaderScreenProps = {
	title: string;
	children: ReactNode;
};

export function BackHeaderScreen({ title, children }: BackHeaderScreenProps) {
	const colors = useThemeColors();

	return (
		<SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
			<View className="flex-row items-center gap-2 px-5 pb-2 pt-2">
				<IconButton
					icon={ChevronLeft}
					shape="circle"
					accessibilityLabel="Back"
					onPress={router.back}
				/>
				<Text numberOfLines={1} className="flex-1 text-[17px] font-semibold text-foreground">
					{title}
				</Text>
			</View>
			<ScrollView contentContainerClassName="px-5 pb-10 pt-3">{children}</ScrollView>
		</SafeAreaView>
	);
}
