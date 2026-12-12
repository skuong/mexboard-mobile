import { openBrowserAsync } from 'expo-web-browser';
import { CreditCard, ExternalLink } from 'lucide-react-native';
import { authClient } from '@/features/auth/lib/auth-client';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Opens the Polar customer portal, where the plan can be bought or changed. */
export function ManageSubscriptionRow() {
	const colors = useThemeColors();

	const openCustomerPortal = async () => {
		const { data: portal } = await authClient.customer.portal();
		if (portal?.url) await openBrowserAsync(portal.url);
	};

	return (
		<SettingsRow
			icon={CreditCard}
			label="Manage subscription"
			onPress={openCustomerPortal}
			accessory={<ExternalLink size={15} strokeWidth={1.8} color={colors.muted} />}
		/>
	);
}
