import { AppTabs } from '@/components/app-tabs';
import { SignedInServices } from '@/features/auth/components/signed-in-services';
import { authClient } from '@/features/auth/lib/auth-client';
import { useLoadClipHistory } from '@/features/clipboard/hooks/use-load-clip-history';
import { useSharedContent } from '@/features/file-transfers/hooks/use-shared-content';

/** The app's tabs, for everyone. What needs an account runs only while someone is signed in. */
export default function TabsLayout() {
	const { data: session } = authClient.useSession();
	useLoadClipHistory();
	useSharedContent();

	return (
		<>
			{session && (
				<SignedInServices
					key={session.user.id}
					sessionToken={session.session.token}
					accountId={session.user.id}
				/>
			)}
			<AppTabs />
		</>
	);
}
