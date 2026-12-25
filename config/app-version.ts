import type { HeadCommit } from './head-commit';

type VersionNameOptions = {
	packageVersion: string;
	commit: HeadCommit;
	isReleaseBuild: boolean;
};

/** "1.1.0" for a release, "1.1.0+f30746a" for any other build made after it. */
export function getVersionName({ packageVersion, commit, isReleaseBuild }: VersionNameOptions) {
	return isReleaseBuild ? packageVersion : `${packageVersion}+${commit.shortHash}`;
}

const MILLISECONDS_PER_MINUTE = 60_000;

/**
 * Android only installs an update whose version code isn't lower than the installed one.
 * The commit's time in minutes makes every newer commit's build an update to the older ones.
 */
export function getAndroidVersionCode(commit: HeadCommit): number {
	return Math.floor(commit.committedAt.getTime() / MILLISECONDS_PER_MINUTE);
}
