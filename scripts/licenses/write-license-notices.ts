import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createAndroidNotices } from './create-android-notices.ts';
import { createPackageNotices } from './create-package-notices.ts';
import { listPackagesInTheApp } from './list-packages-in-the-app.ts';

const NOTICES_FILE = 'src/features/licenses/license-notices.json';

const notices = {
	packages: createPackageNotices(listPackagesInTheApp()),
	androidLibraries: createAndroidNotices(),
};
writeFileSync(NOTICES_FILE, `${JSON.stringify(notices, null, '\t')}\n`);
execFileSync('npx', ['biome', 'format', '--write', NOTICES_FILE], { stdio: 'inherit' });
