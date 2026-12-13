import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useSessionToken } from '../hooks/use-session-token';
import { confirmEncryptionChange } from '../lib/confirm-encryption-change';
import { resetSyncKey } from '../lib/manage-sync-encryption';

/** Shown after the user turned encryption off. Turning it on makes a fresh key. */
export function EncryptionOffDetails() {
	const sessionToken = useSessionToken();
	const confirmTurnOn = () =>
		confirmEncryptionChange(
			'Turn on end-to-end encryption?',
			'This phone makes a new key. Your other devices will need your approval to keep syncing.',
			'Turn on',
			async () => {
				if (sessionToken) await resetSyncKey(sessionToken);
			},
		);

	return (
		<View>
			<View className="rounded-2xl border border-border bg-surface p-4">
				<Text className="text-[17px] font-semibold text-foreground">Encryption is off</Text>
				<Text className="mt-1 text-[14px] leading-5 text-muted">
					The Mexboard server can read clips you send.
				</Text>
			</View>
			<Button label="Turn on encryption" onPress={confirmTurnOn} className="mt-8" />
		</View>
	);
}
