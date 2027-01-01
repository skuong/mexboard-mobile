import { openBrowserAsync } from 'expo-web-browser';
import { Switch, Text, View } from 'react-native';
import {
	LIBRARY_RULES_URL,
	PRIVACY_POLICY_URL,
	TERMS_OF_USE_URL,
} from '@/features/auth/lib/legal-pages';
import { useThemeColors } from '@/theme/use-theme-colors';

export type LegalAgreementSwitchProps = {
	hasAgreed: boolean;
	onHasAgreedChange: (hasAgreed: boolean) => void;
};

const AGREEMENT_LABEL = 'I agree to the Terms of use, Privacy policy and Slide library rules';

export function LegalAgreementSwitch({ hasAgreed, onHasAgreedChange }: LegalAgreementSwitchProps) {
	const colors = useThemeColors();

	return (
		<View className="flex-row items-center gap-3 py-1">
			<Switch
				value={hasAgreed}
				onValueChange={onHasAgreedChange}
				accessibilityLabel={AGREEMENT_LABEL}
				trackColor={{ true: colors.foreground, false: colors.surfaceStrong }}
				thumbColor={hasAgreed ? colors.background : colors.muted}
				ios_backgroundColor={colors.surfaceStrong}
			/>
			<Text className="flex-1 text-[13px] leading-5 text-muted">
				I agree to the <LegalPageLink url={TERMS_OF_USE_URL} label="Terms of use" />,{' '}
				<LegalPageLink url={PRIVACY_POLICY_URL} label="Privacy policy" /> and{' '}
				<LegalPageLink url={LIBRARY_RULES_URL} label="Slide library rules" />
			</Text>
		</View>
	);
}

function LegalPageLink({ url, label }: { url: string; label: string }) {
	return (
		<Text
			accessibilityRole="link"
			onPress={() => void openBrowserAsync(url)}
			className="text-foreground underline"
		>
			{label}
		</Text>
	);
}
