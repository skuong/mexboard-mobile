import { Lock, Mail, User } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { FormErrorText } from '@/features/auth/components/form-error-text';
import {
	LegalAgreementSwitch,
	type LegalAgreementSwitchProps,
} from '@/features/auth/components/legal-agreement-switch';
import { authClient } from '@/features/auth/lib/auth-client';

type Mode = 'sign-in' | 'sign-up';

/**
 * Email and password, for signing in or creating an account, once the person
 * agrees to the legal pages.
 */
export function PasswordForm({ hasAgreed, onHasAgreedChange }: LegalAgreementSwitchProps) {
	const [mode, setMode] = useState<Mode>('sign-in');
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const isSignUp = mode === 'sign-up';

	const submit = async () => {
		setIsSubmitting(true);
		setErrorMessage(null);
		const options = { headers: { platform: 'mobile' } };
		const { error } = isSignUp
			? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password }, options)
			: await authClient.signIn.email({ email: email.trim(), password }, options);
		setIsSubmitting(false);

		if (error) setErrorMessage(error.message ?? 'Something went wrong. Try again.');
	};

	return (
		<View className="gap-2.5">
			{isSignUp && <TextField icon={User} value={name} onChangeText={setName} placeholder="Name" />}
			<TextField
				icon={Mail}
				value={email}
				onChangeText={setEmail}
				placeholder="you@example.com"
				autoCapitalize="none"
				keyboardType="email-address"
				textContentType="emailAddress"
			/>
			<TextField
				icon={Lock}
				value={password}
				onChangeText={setPassword}
				placeholder="Password"
				secureTextEntry
				textContentType={isSignUp ? 'newPassword' : 'password'}
			/>
			<LegalAgreementSwitch hasAgreed={hasAgreed} onHasAgreedChange={onHasAgreedChange} />
			<Button
				label={isSignUp ? 'Create account' : 'Sign in'}
				onPress={submit}
				isLoading={isSubmitting}
				disabled={!hasAgreed || !email || !password || (isSignUp && !name)}
			/>
			<FormErrorText message={errorMessage} />
			<Pressable onPress={() => setMode(isSignUp ? 'sign-in' : 'sign-up')} className="py-2">
				<Text className="text-center text-[14px] text-muted">
					{isSignUp ? 'Have an account? Sign in' : 'New here? Create an account'}
				</Text>
			</Pressable>
		</View>
	);
}
