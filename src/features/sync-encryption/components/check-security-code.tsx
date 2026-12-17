import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { SectionLabel } from '@/components/section-label';
import { useToastStore } from '@/features/toast/toast-store';
import { confirmApprovedSyncKey, rejectApprovedSyncKey } from '../lib/confirm-approved-sync-key';

/**
 * Another device approved this phone. The key came through the server, so it
 * is only used once the user sees the same code on a device that already had
 * the key: a server that made up its own key would show a different one.
 */
export function CheckSecurityCode({ securityCode }: { securityCode: string }) {
	const confirm = () =>
		confirmApprovedSyncKey().catch((error: unknown) =>
			useToastStore.getState().showToast({
				title: "That didn't work",
				message: error instanceof Error ? error.message : undefined,
			}),
		);

	return (
		<View>
			<View className="rounded-2xl border border-border bg-surface p-4">
				<Text className="text-[17px] font-semibold text-foreground">Check the security code</Text>
				<Text className="mt-1 text-[14px] leading-5 text-muted">
					This phone was approved. Before clips sync, open encryption settings on the device that
					approved it and check that it shows this same code.
				</Text>
			</View>

			<SectionLabel>Security code</SectionLabel>
			<View className="rounded-2xl border border-border bg-surface p-4">
				<Text
					selectable
					className="text-center font-mono text-[17px] tracking-wider text-foreground"
				>
					{securityCode}
				</Text>
			</View>

			<View className="mt-8 gap-2.5">
				<Button label="Codes match" onPress={() => void confirm()} />
				<Button label="They're different" variant="secondary" onPress={rejectApprovedSyncKey} />
			</View>
		</View>
	);
}
