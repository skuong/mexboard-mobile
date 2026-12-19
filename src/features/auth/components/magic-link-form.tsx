import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { FormErrorText } from '@/features/auth/components/form-error-text';
import {
	LegalAgreementSwitch,
	type LegalAgreementSwitchProps,
} from '@/features/auth/components/legal-agreement-switch';
import { authClient } from '@/features/auth/lib/auth-client';

/**
 * Signs in with a one-time link sent by email. The link opens the app via
 * mexboard://. Sending waits until the person agrees to the legal pages.
 */
export function MagicLinkForm({ hasAgreed, onHasAgreedChange }: LegalAgreementSwitchProps) {
	const [email, setEmail] = useState('');
	const [sentToEmail, setSentToEmail] = useState<string | null>(null);
	const [isSending, setIsSending] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const sendLink = async () => {
		setIsSending(true);
		setErrorMessage(null);
		const { error } = await authClient.signIn.magicLink(
			{ email: email.trim(), callbackURL: 'mexboard://' },
			{ headers: { platform: 'mobile' } },
		);
		setIsSending(false);

		if (error) setErrorMessage(error.message ?? 'Could not send the link. Try again.');
		else setSentToEmail(email.trim());
	};

	if (sentToEmail) {
		return (
			<View className="rounded-2xl border border-border p-4">
				<Text className="text-base font-semibold text-foreground">Check your inbox</Text>
				<Text className="mt-1 text-[14px] leading-5 text-muted">
					We sent a sign-in link to {sentToEmail}. Open it on this phone.
				</Text>
				<Button
					label="Use a different email"
					variant="secondary"
					onPress={() => setSentToEmail(null)}
					className="mt-4"
				/>
			</View>
		);
	}

	return (
		<View className="gap-2.5">
			<TextField
				icon={Mail}
				value={email}
				onChangeText={setEmail}
				placeholder="you@example.com"
				autoCapitalize="none"
				autoComplete="email"
				keyboardType="email-address"
				textContentType="emailAddress"
			/>
			<LegalAgreementSwitch hasAgreed={hasAgreed} onHasAgreedChange={onHasAgreedChange} />
			<Button
				label="Email me a sign-in link"
				onPress={sendLink}
				isLoading={isSending}
				disabled={!hasAgreed || !email.includes('@')}
			/>
			<FormErrorText message={errorMessage} />
		</View>
	);
}
