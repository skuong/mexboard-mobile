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
import { signInWithPassword, signUpWithPassword } from '@/features/auth/lib/password-account';

type Mode = 'sign-in' | 'sign-up';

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
		const credentials = { email: email.trim(), password };
		const { error } = isSignUp
			? await signUpWithPassword({
					...credentials,
					name: name.trim(),
					hasAgreedToLegalPages: hasAgreed,
				})
			: await signInWithPassword(credentials);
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
