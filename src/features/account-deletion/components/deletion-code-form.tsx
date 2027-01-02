import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { SettingsSwitchRow } from '@/features/settings/components/settings-switch-row';
import type { AccountDeletion } from '../hooks/use-account-deletion';
import { DELETION_CODE_LENGTH } from '../lib/account-deletion-api';

type DeletionCodeFormProps = { deletion: AccountDeletion; email: string };

const digitsOf = (text: string) => text.replace(/\D/g, '').slice(0, DELETION_CODE_LENGTH);

export function DeletionCodeForm({
	deletion: { emailCode, deleteAccount },
	email,
}: DeletionCodeFormProps) {
	const [code, setCode] = useState('');
	const [deletesClipsHere, setDeletesClipsHere] = useState(false);

	const sendNewCode = () => {
		setCode('');
		deleteAccount.reset();
		emailCode.mutate();
	};
	const confirmDeletion = () =>
		deleteAccount.mutate({ code, clipsAfterDeletion: deletesClipsHere ? 'delete' : 'keep' });

	return (
		<View className="gap-3">
			<Text className="text-[14px] leading-5 text-muted">Type the code we sent to {email}.</Text>
			<TextField
				value={code}
				onChangeText={(text) => setCode(digitsOf(text))}
				placeholder="6-digit code"
				accessibilityLabel="6-digit code"
				keyboardType="number-pad"
				autoComplete="one-time-code"
				textContentType="oneTimeCode"
			/>
			<SettingsGroup>
				<SettingsSwitchRow
					icon={Trash2}
					label="Delete the clips on this phone too"
					value={deletesClipsHere}
					onValueChange={setDeletesClipsHere}
				/>
			</SettingsGroup>
			<Text className="text-[13px] leading-5 text-muted">
				Received files that you haven't saved are deleted either way. This can't be undone.
			</Text>
			<Button
				label="Delete my account"
				onPress={confirmDeletion}
				disabled={code.length !== DELETION_CODE_LENGTH}
				isLoading={deleteAccount.isPending}
			/>
			<Button
				variant="secondary"
				label="Send a new code"
				onPress={sendNewCode}
				disabled={deleteAccount.isPending}
			/>
		</View>
	);
}
