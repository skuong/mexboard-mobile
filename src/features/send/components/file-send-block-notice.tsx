import { router } from 'expo-router';
import { KeyRound, Lock, type LucideIcon, MonitorSmartphone, WifiOff } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { FileSendBlock } from '../lib/find-file-send-block';

const NOTICES: Record<FileSendBlock, { icon: LucideIcon; title: string; text: string }> = {
	offline: {
		icon: WifiOff,
		title: "You're offline",
		text: 'Connect to Wi-Fi or mobile data, and you can pick files here.',
	},
	'encryption-off': {
		icon: KeyRound,
		title: 'Turn on encryption to send files',
		text: 'Mexboard only sends files encrypted. Text still works without it.',
	},
	'needs-approval': {
		icon: Lock,
		title: 'Approve this phone first',
		text: 'Files are encrypted before they leave. Approve this phone on your computer, then send.',
	},
	'no-other-device': {
		icon: MonitorSmartphone,
		title: 'No other device yet',
		text: 'Install Mexboard on your computer and sign in with the same account.',
	},
};

function CheckDevicesButton() {
	const { isFetching, refetch } = useOtherDevices();
	return <Button label="Check again" onPress={() => refetch()} isLoading={isFetching} />;
}

/**
 * The button that leads to the fix. The sheet stays open under the encryption screen, with any
 * files it already holds. Being offline has none: the notice goes once the phone is
 * back online.
 */
function FixButton({ block }: { block: FileSendBlock }) {
	if (block === 'offline') return null;
	if (block === 'no-other-device') return <CheckDevicesButton />;
	return (
		<Button
			label={block === 'encryption-off' ? 'Turn on encryption' : 'Show the code'}
			onPress={() => router.push('/encryption')}
		/>
	);
}

/** Takes the Files tab's place when nothing can be sent, before the user picks files in vain. */
export function FileSendBlockNotice({ block }: { block: FileSendBlock }) {
	const colors = useThemeColors();
	const { icon: Icon, title, text } = NOTICES[block];

	return (
		<View className="flex-1 justify-center px-3 pb-16">
			<View className="mb-5 size-16 items-center justify-center self-center rounded-2xl border border-border bg-surface">
				<Icon size={28} strokeWidth={1.8} color={colors.foreground} />
			</View>
			<Text className="text-center text-[19px] font-semibold text-foreground">{title}</Text>
			<Text className="mb-6 mt-2 text-center text-[15px] leading-[22px] text-muted">{text}</Text>
			<FixButton block={block} />
		</View>
	);
}
