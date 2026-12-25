import { MonitorSmartphone } from 'lucide-react-native';
import { TabScreen } from '@/components/tab-screen';
import { SignInCard } from '@/features/auth/components/sign-in-card';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import { AccountDevices } from '@/features/devices/components/account-devices';

/** The account's phones and computers, or what an account is for while signed out. */
export default function DevicesScreen() {
	const isSignedIn = useIsSignedIn();
	if (isSignedIn) return <AccountDevices />;

	return (
		<TabScreen title="Devices">
			<SignInCard
				icon={MonitorSmartphone}
				title="Connect your computer"
				description="Sign in here and on your computer with the same account. Then you can send clips and files between them, end-to-end encrypted."
			/>
		</TabScreen>
	);
}
