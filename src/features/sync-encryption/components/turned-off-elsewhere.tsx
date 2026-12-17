import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useSessionToken } from '../hooks/use-session-token';
import { confirmEncryptionChange } from '../lib/confirm-encryption-change';
import { resetSyncKey, turnOffSyncEncryption } from '../lib/manage-sync-encryption';

/**
 * The server says encryption is off, but it wasn't turned off on this phone.
 * Nothing syncs until the user turns it off here too, so a server that only
 * claims it's off can't get clips sent as plain text.
 */
export function TurnedOffElsewhere() {
	const sessionToken = useSessionToken();
	const confirmTurnOn = () =>
		confirmEncryptionChange(
			'Turn encryption on again?',
			"This phone makes a new key. Your other devices will need its approval, and older clips can't be opened.",
			'Turn on',
			async () => {
				if (sessionToken) await resetSyncKey(sessionToken);
			},
		);
	const confirmTurnOff = () =>
		confirmEncryptionChange(
			'Turn off encryption on this phone?',
			"Clips from this phone will be sent so the Mexboard server can read them. If you didn't turn it off yourself, turn it on again instead.",
			'Turn off',
			async () => {
				if (sessionToken) await turnOffSyncEncryption(sessionToken);
			},
		);

	return (
		<View>
			<View className="rounded-2xl border border-border bg-surface p-4">
				<Text className="text-[17px] font-semibold text-foreground">Sync is paused</Text>
				<Text className="mt-1 text-[14px] leading-5 text-muted">
					Encryption was turned off on another device. This phone won't send or receive clips until
					you choose what to do here.
				</Text>
			</View>
			<View className="mt-8 gap-2.5">
				<Button label="Turn on again" onPress={confirmTurnOn} />
				<Button label="Turn off here too" variant="secondary" onPress={confirmTurnOff} />
			</View>
		</View>
	);
}
