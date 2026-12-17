import { Laptop, type LucideIcon, Monitor, Smartphone } from 'lucide-react-native';
import { View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { DevicePlatform } from '../devices-query';

const PLATFORM_ICONS: Record<DevicePlatform, LucideIcon> = {
	ios: Smartphone,
	android: Smartphone,
	macos: Laptop,
	linux: Monitor,
	windows: Monitor,
};

/** A phone, a laptop or a computer screen, for the device's platform. */
export function getPlatformIcon(platform: DevicePlatform): LucideIcon {
	return PLATFORM_ICONS[platform];
}

/** The small square at the start of a device row. */
export function DeviceTile({ icon: Icon }: { icon: LucideIcon }) {
	const colors = useThemeColors();

	return (
		<View className="size-9 items-center justify-center rounded-[10px] border border-border bg-surface-strong">
			<Icon size={18} strokeWidth={1.8} color={colors.muted} />
		</View>
	);
}
