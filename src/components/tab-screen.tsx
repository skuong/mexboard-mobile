import type { ReactElement, ReactNode } from 'react';
import { type RefreshControlProps, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabScreenProps = {
	title: string;
	children: ReactNode;
	refreshControl?: ReactElement<RefreshControlProps>;
};

/** A scrolling tab with its large title at the top. */
export function TabScreen({ title, children, refreshControl }: TabScreenProps) {
	const insets = useSafeAreaInsets();

	return (
		<ScrollView
			className="flex-1 bg-background"
			contentContainerClassName="px-5 pb-10"
			contentContainerStyle={{ paddingTop: insets.top + 14 }}
			refreshControl={refreshControl}
		>
			<Text className="mb-4 mt-1 text-[34px] font-semibold tracking-tight text-foreground">
				{title}
			</Text>
			{children}
		</ScrollView>
	);
}
