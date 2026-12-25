import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { useThemeColors } from '@/theme/use-theme-colors';
import { addTile } from '../lib/add-tile';
import type { AppTile } from '../lib/quick-send-module';

type AddTileRowProps = { tile: AppTile; label: string; icon: LucideIcon };

/** A settings row that offers to add one of the app's tiles to Quick Settings. */
export function AddTileRow({ tile, label, icon }: AddTileRowProps) {
	const colors = useThemeColors();

	return (
		<SettingsRow
			icon={icon}
			label={label}
			onPress={() => addTile(tile)}
			accessory={<ChevronRight size={16} strokeWidth={1.8} color={colors.muted} />}
		/>
	);
}
