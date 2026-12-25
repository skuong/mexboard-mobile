import { router, useLocalSearchParams } from 'expo-router';
import { X } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { IconButton } from '@/components/icon-button';
import { Logo } from '@/components/logo';
import { FloatingClipChips } from '@/features/auth/components/floating-clip-chips';
import { MagicLinkForm } from '@/features/auth/components/magic-link-form';
import { PasswordForm } from '@/features/auth/components/password-form';
import { SignInHeadline } from '@/features/auth/components/sign-in-headline';
import type { SignInReason } from '@/features/auth/lib/open-sign-in';

type SignInMethod = 'magic-link' | 'password';

/** Opened over the screen that asked for it, and closed by AppStack once someone signs in. */
export default function SignInScreen() {
	const insets = useSafeAreaInsets();
	const { reason } = useLocalSearchParams<{ reason?: SignInReason }>();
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
				<View className="flex-row items-center justify-between">
					<Logo />
					<IconButton icon={X} shape="circle" accessibilityLabel="Close" onPress={router.back} />
				</View>
				<FloatingClipChips />

				<SignInHeadline reason={reason} />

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
