import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PACKAGE_NAME_IN_PATH = /.*node_modules\/((?:@[^/]+\/)?[^/]+)\//;
const SCRIPT_FOLDER = '_expo/static/js/android';

type SourceMap = { sources?: string[]; sections?: { map: SourceMap }[] };

const sourcesOf = ({ sources = [], sections = [] }: SourceMap): string[] => [
	...sources,
	...sections.flatMap(({ map }) => sourcesOf(map)),
];

function listBundledFiles(exportFolder: string) {
	const scriptFolder = join(exportFolder, SCRIPT_FOLDER);
	return readdirSync(scriptFolder)
		.filter((file) => file.endsWith('.map'))
		.flatMap((file) => sourcesOf(JSON.parse(readFileSync(join(scriptFolder, file), 'utf-8'))));
}

function listPackagesWithJavaScript() {
	const exportFolder = mkdtempSync(join(tmpdir(), 'mexboard-licenses-'));
	try {
		execFileSync(
			'npx',
			[
				'expo',
				'export',
				'--platform=android',
				'--source-maps',
				'--no-bytecode',
				'--output-dir',
				exportFolder,
			],
			{ stdio: 'inherit' },
		);
		return listBundledFiles(exportFolder).flatMap(
			(file) => PACKAGE_NAME_IN_PATH.exec(file)?.[1] ?? [],
		);
	} finally {
		rmSync(exportFolder, { recursive: true });
	}
}

function listPackagesWithAndroidCode() {
	const output = execFileSync(
		'npx',
		['expo-modules-autolinking', 'resolve', '--platform=android', '--json'],
		{ encoding: 'utf-8' },
	);
	const { modules } = JSON.parse(output) as { modules: { packageName: string }[] };
	return modules
		.map(({ packageName }) => packageName)
		.filter((packageName) => existsSync(join('node_modules', packageName)));
}

export function listPackagesInTheApp() {
	return [...new Set([...listPackagesWithJavaScript(), ...listPackagesWithAndroidCode()])];
}
