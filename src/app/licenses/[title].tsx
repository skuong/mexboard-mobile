import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { BackHeaderScreen } from '@/components/back-header-screen';
import { SectionLabel } from '@/components/section-label';
import { CoveredNames } from '@/features/licenses/components/covered-names';
import { findLicenseNotice } from '@/features/licenses/lib/license-notices';

export default function LicenseNoticeScreen() {
	const { title } = useLocalSearchParams<{ title: string }>();
	const notice = findLicenseNotice(title);
	if (!notice) return null;

	return (
		<BackHeaderScreen title={title}>
			<Text className="text-sm text-muted">{`${notice.license} license`}</Text>
			{notice.names.length > 1 && <CoveredNames names={notice.names} />}
			<SectionLabel>Notice</SectionLabel>
			<View className="rounded-2xl border border-border bg-surface p-3.5">
				<Text selectable className="text-[13px] leading-[19px] text-foreground">
					{notice.text}
				</Text>
			</View>
		</BackHeaderScreen>
	);
}
