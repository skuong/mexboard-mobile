/**
 * What a push to main leads to:
 * - `none`: no commit since the last release needs a new one.
 * - `open-pull-request`: package.json doesn't have the next version yet, so a release PR sets it.
 * - `publish`: the release PR was merged, so the version is ready to build and publish.
 */
export type ReleaseStep = 'none' | 'open-pull-request' | 'publish';

export function getReleaseStep(
	currentVersion: string,
	nextVersion: string | undefined,
): ReleaseStep {
	if (!nextVersion) return 'none';
	return nextVersion === currentVersion ? 'publish' : 'open-pull-request';
}
