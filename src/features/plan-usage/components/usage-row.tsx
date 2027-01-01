import type { LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import { warnAboutUsage } from '../lib/warn-about-usage';

type UsageRowProps = {
	icon: LucideIcon;
	label: string;
	description: string;
	used: number;
	limit: number | null;
	format: (amount: number) => string;
};

export function UsageRow({ icon: Icon, label, description, used, limit, format }: UsageRowProps) {
	const colors = useThemeColors();
	const warning = warnAboutUsage(used, limit);

	return (
		<View className="flex-row items-center gap-3 px-3.5 py-3">
			<Icon size={18} strokeWidth={1.8} color={colors.muted} />
			<View className="min-w-0 flex-1">
				<Text className="text-[15px] text-foreground">{label}</Text>
				<Text className="mt-0.5 text-[12.5px] text-muted">
					{warning ? `${warning} ${description}` : description}
				</Text>
			</View>
			<Text className="text-[13px] text-muted">
				{limit === null ? format(used) : `${format(used)} of ${format(limit)}`}
			</Text>
		</View>
	);
}
