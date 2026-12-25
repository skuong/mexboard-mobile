import { router } from 'expo-router';
import { LogIn } from 'lucide-react-native';
import { Keyboard, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { openSignIn } from '@/features/auth/lib/open-sign-in';
import { saveTextOnPhone } from '@/features/clipboard/lib/save-text-on-phone';
import { keepUnfinishedSend } from '../lib/unfinished-send';
import { useSendSheetStore } from '../send-sheet-store';

/** Signed out, the foot of the Send sheet: sign in and come back, or keep the text here. */
export function SignInToSend() {
	const textToSave = useSendSheetStore((state) =>
		state.kind === 'text' && state.text.trim() !== '' ? state.text : null,
	);

	const signIn = () => {
		Keyboard.dismiss();
		keepUnfinishedSend().catch((error) => console.warn('Keeping an unfinished send failed', error));
		openSignIn('send');
	};

	const saveInstead = async (text: string) => {
		await saveTextOnPhone(text);
		router.back();
	};

	return (
		<View className="gap-2.5 pt-3">
			<Text className="text-center text-[13px] leading-5 text-muted">
				Sending goes to the devices on your account, so it needs one.
			</Text>
			<Button label="Sign in to send" icon={LogIn} onPress={signIn} />
			{textToSave && (
				<Button
					label="Save on this phone instead"
					variant="secondary"
					onPress={() => saveInstead(textToSave)}
				/>
			)}
		</View>
	);
}
