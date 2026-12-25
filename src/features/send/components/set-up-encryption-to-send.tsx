import { router } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import { Keyboard, Text, View } from 'react-native';
import { Button } from '@/components/button';

/**
 * The foot of the Send sheet while this phone can't encrypt yet, as after signing in to an
 * account whose Encryption key only its other devices hold.
 */
export function SetUpEncryptionToSend() {
	const openEncryption = () => {
		Keyboard.dismiss();
		router.push('/encryption');
	};

	return (
		<View className="gap-2.5 pt-3">
			<Text className="text-center text-[13px] leading-5 text-muted">
				What you send is encrypted first. Finish setting that up on this phone, then come back here.
			</Text>
			<Button label="Finish setting up encryption" icon={ShieldCheck} onPress={openEncryption} />
		</View>
	);
}
