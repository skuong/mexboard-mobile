import semanticRelease from 'semantic-release';

export type NextRelease = {
	version: string;
	notes: string;
};

/** Works out the next version from the commits since the last release. Null when none need one. */
export async function findNextRelease(): Promise<NextRelease | null> {
	const result = await semanticRelease({ dryRun: true }, { stdout: process.stderr });
	if (!result) return null;
	if (!result.lastRelease.version) {
		throw new Error('No release tag to count from. Tag the last released commit, such as v1.0.0.');
	}

	const { version, notes = '' } = result.nextRelease;
	return { version, notes: notes.trim() };
}
