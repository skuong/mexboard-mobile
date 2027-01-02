import { OpenSourceLicensesRow } from '@/features/licenses/components/open-source-licenses-row';
import { AppVersionRow } from './app-version-row';
import { SettingsGroup } from './settings-group';

export function AboutSettingsGroup() {
	return (
		<SettingsGroup title="About">
			<AppVersionRow />
			<OpenSourceLicensesRow />
		</SettingsGroup>
	);
}
