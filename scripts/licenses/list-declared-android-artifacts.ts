import { existsSync, globSync, readFileSync } from 'node:fs';

const DEPENDENCY = /^\s*(?:api|implementation)\s*\(?\s*["']([\w.-]+:[\w.-]+)/gm;
const CATALOG_DEPENDENCY = /^\s*(?:api|implementation)\(libs\.([\w.]+)\)/gm;
const CATALOG_ENTRY = /^([\w-]+) = \{ module = "([^"]+)"/gm;

const REACT_NATIVE_BUILD_FILE = 'node_modules/react-native/ReactAndroid/build.gradle.kts';
const REACT_NATIVE_CATALOG = 'node_modules/react-native/gradle/libs.versions.toml';

const firstMatches = (text: string, pattern: RegExp) =>
	[...text.matchAll(pattern)].map((match) => match[1]);

function listReactNativeArtifacts() {
	const catalog = new Map(
		[...readFileSync(REACT_NATIVE_CATALOG, 'utf-8').matchAll(CATALOG_ENTRY)].map(
			([, alias, artifact]) => [alias.replaceAll('-', '.'), artifact],
		),
	);
	return firstMatches(readFileSync(REACT_NATIVE_BUILD_FILE, 'utf-8'), CATALOG_DEPENDENCY).map(
		(alias) => catalog.get(alias) ?? alias,
	);
}

export function listDeclaredAndroidArtifacts(packageNames: string[]) {
	const buildFiles = [
		...packageNames.map((packageName) => `node_modules/${packageName}/android/build.gradle`),
		...globSync('modules/*/android/build.gradle'),
	].filter((file) => existsSync(file));
	const moduleArtifacts = buildFiles.flatMap((file) =>
		firstMatches(readFileSync(file, 'utf-8'), DEPENDENCY),
	);
	return [...new Set([...moduleArtifacts, ...listReactNativeArtifacts()])];
}
