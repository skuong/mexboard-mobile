import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { SectionLabel } from '@/components/section-label';
import { useSessionToken } from '../hooks/use-session-token';
import { confirmEncryptionChange } from '../lib/confirm-encryption-change';
import { resetSyncKey, turnOffSyncEncryption } from '../lib/manage-sync-encryption';

export function EncryptionOnDetails({ securityCode }: { securityCode: string }) {
	const sessionToken = useSessionToken();

	const confirmReset = () =>
		confirmEncryptionChange(
			'Reset the encryption key?',
			"Your other devices will need your approval again, and clips sent before the reset can't be opened.",
			'Reset key',
			async () => {
				if (sessionToken) await resetSyncKey(sessionToken);
			},
		);
	const confirmTurnOff = () =>
		confirmEncryptionChange(
			'Turn off end-to-end encryption?',
			'New clips will be sent so the Mexboard server can read them. You can turn encryption back on here.',
			'Turn off',
			async () => {
				if (sessionToken) await turnOffSyncEncryption(sessionToken);
			},
		);

	return (
		<View>
			<View className="rounded-2xl border border-border bg-surface p-4">
				<Text className="text-[17px] font-semibold text-foreground">Encryption is on</Text>
				<Text className="mt-1 text-[14px] leading-5 text-muted">
					Clips are locked on this phone before they're sent. Only your devices can read them, not
					the Mexboard server.
				</Text>
			</View>

			<SectionLabel>Security code</SectionLabel>
			<View className="rounded-2xl border border-border bg-surface p-4">
				<Text
					selectable
					className="text-center font-mono text-[17px] tracking-wider text-foreground"
				>
					{securityCode}
				</Text>
				<Text className="mt-2 text-center text-[13px] text-muted">
					The same on all your devices. If one shows a different code, reset the key.
				</Text>
			</View>

			<SectionLabel>Add a device</SectionLabel>
			<Text className="mx-0.5 text-[14px] leading-5 text-muted">
				Sign in to Mexboard on it, then approve it here when it shows a 6-digit code.
			</Text>

			<View className="mt-8 gap-2.5">
				<Button label="Reset key" variant="secondary" onPress={confirmReset} />
				<Button label="Turn off encryption" variant="secondary" onPress={confirmTurnOff} />
			</View>
		</View>
	);
}
