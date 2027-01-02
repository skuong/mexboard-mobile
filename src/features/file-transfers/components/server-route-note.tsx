import { Info } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { getCachedDeviceName } from '@/features/devices/lib/device-name';
import { useThemeColors } from '@/theme/use-theme-colors';
import { type DirectProblem, explainServerRoute } from '../lib/direct-problem';

type ServerRouteNoteProps = { computerId: string; problem: DirectProblem; isSent: boolean };

export function ServerRouteNote({ computerId, problem, isSent }: ServerRouteNoteProps) {
	const colors = useThemeColors();
	return (
		<View className="mt-2.5 flex-row gap-2 border-t border-border pt-2.5">
			<View className="pt-0.5">
				<Info size={15} strokeWidth={2} color={colors.foreground} />
			</View>
			<Text className="flex-1 text-[13px] leading-5 text-foreground">
				{explainServerRoute(problem, getCachedDeviceName(computerId), isSent)}
			</Text>
		</View>
	);
}
