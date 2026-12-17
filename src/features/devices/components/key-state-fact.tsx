import clsx from 'clsx';
import { KeyRound } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { SyncKeyState } from '../devices-query';

const KEY_STATE_LABELS: Record<SyncKeyState, string> = {
	current: 'Has the key',
	old: 'Old key',
	none: 'No key',
	unknown: 'Update to check',
};

/** A theme color name. The current key stands out, a missing or unknown one fades. */
type Tone = 'foreground' | 'muted' | 'subtle';

const KEY_STATE_TONES: Record<SyncKeyState, Tone> = {
	current: 'foreground',
	old: 'muted',
	none: 'subtle',
	unknown: 'subtle',
};

const TONE_TEXT_CLASSES: Record<Tone, string> = {
	foreground: 'text-foreground',
	muted: 'text-muted',
	subtle: 'text-subtle',
};

/** A key icon and whether the device holds the account's current sync key. */
export function KeyStateFact({ keyState }: { keyState: SyncKeyState }) {
	const colors = useThemeColors();
	const tone = KEY_STATE_TONES[keyState];

	return (
		<View className="flex-row items-center gap-1.5">
			<KeyRound size={14} strokeWidth={1.8} color={colors[tone]} />
			<Text className={clsx('text-[13px]', TONE_TEXT_CLASSES[tone])}>
				{KEY_STATE_LABELS[keyState]}
			</Text>
		</View>
	);
}
