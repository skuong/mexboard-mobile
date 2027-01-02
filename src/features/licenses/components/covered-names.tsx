import { Text, View } from 'react-native';
import { SectionLabel } from '@/components/section-label';

export function CoveredNames({ names }: { names: string[] }) {
	return (
		<>
			<SectionLabel>{`Covers ${names.length}`}</SectionLabel>
			<View className="flex-row flex-wrap gap-1.5">
				{names.map((name) => (
					<View key={name} className="rounded-full border border-border px-2.5 py-1">
						<Text className="text-[13px] text-foreground">{name}</Text>
					</View>
				))}
			</View>
		</>
	);
}
