import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { FloatingClipChips } from '@/features/auth/components/floating-clip-chips';
import { MagicLinkForm } from '@/features/auth/components/magic-link-form';
import { PasswordForm } from '@/features/auth/components/password-form';

type SignInMethod = 'magic-link' | 'password';

export default function SignInScreen() {
	const insets = useSafeAreaInsets();
	const [method, setMethod] = useState<SignInMethod>('magic-link');
	// Kept here so switching between a link and a password keeps the answer.
	const [hasAgreedToLegalPages, setHasAgreedToLegalPages] = useState(false);
	const legalAgreement = {
		hasAgreed: hasAgreedToLegalPages,
		onHasAgreedChange: setHasAgreedToLegalPages,
	};

	return (
		<KeyboardAvoidingView behavior="padding" className="flex-1 bg-background">
			<ScrollView
				keyboardShouldPersistTaps="handled"
				contentContainerClassName="grow px-6"
				contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }}
			>
				<Logo />
				<FloatingClipChips />

				<Text className="text-[40px] font-semibold leading-[42px] tracking-tighter text-foreground">
					Everything you copy, now in your pocket.
				</Text>
				<Text className="mt-3.5 text-base leading-6 text-muted">
					Clips from your desktop land here, ready to paste.
				</Text>

				<View className="min-h-8 flex-1" />

				{method === 'magic-link' ? (
					<MagicLinkForm {...legalAgreement} />
				) : (
					<PasswordForm {...legalAgreement} />
				)}

				<View className="my-4 flex-row items-center gap-3">
					<View className="h-px flex-1 bg-border" />
					<Text className="text-[13px] text-subtle">or</Text>
					<View className="h-px flex-1 bg-border" />
				</View>

				<Button
					variant="secondary"
					label={method === 'magic-link' ? 'Use a password instead' : 'Email me a link instead'}
					onPress={() => setMethod(method === 'magic-link' ? 'password' : 'magic-link')}
				/>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}
