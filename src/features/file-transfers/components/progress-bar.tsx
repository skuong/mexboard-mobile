import { View } from 'react-native';

/** A thin bar filled to `fraction` (0 to 1). */
export function ProgressBar({ fraction }: { fraction: number }) {
	const percent = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
	return (
		<View
			accessibilityRole="progressbar"
			accessibilityValue={{ min: 0, max: 100, now: percent }}
			className="h-1.5 overflow-hidden rounded-full bg-surface-strong"
		>
			<View className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
		</View>
	);
}
