import { Text } from 'react-native';
import { BackHeaderScreen } from '@/components/back-header-screen';
import { LicenseNoticeRow } from '@/features/licenses/components/license-notice-row';
import {
	androidLibraryNotices,
	packageNotices,
	titleOf,
} from '@/features/licenses/lib/license-notices';
import { SettingsGroup } from '@/features/settings/components/settings-group';

export default function LicensesScreen() {
	return (
		<BackHeaderScreen title="Open source licenses">
			<Text className="mb-3.5 text-sm leading-5 text-muted">
				Mexboard is built with this open source software. Thank you to everyone who made it.
			</Text>
			<SettingsGroup>
				{packageNotices.map((notice) => (
					<LicenseNoticeRow key={titleOf(notice)} notice={notice} />
				))}
			</SettingsGroup>
			<SettingsGroup title="Android libraries">
				{androidLibraryNotices.map((notice) => (
					<LicenseNoticeRow key={titleOf(notice)} notice={notice} />
				))}
			</SettingsGroup>
		</BackHeaderScreen>
	);
}
