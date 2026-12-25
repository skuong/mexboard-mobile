import semanticRelease from 'semantic-release';

export type NextRelease = {
	version: string;
	notes: string;
};

/** Works out the next version from the commits since the last release. Null when none need one. */
export async function findNextRelease(): Promise<NextRelease | null> {
	const result = await semanticRelease({ dryRun: true }, { stdout: process.stderr });
	if (!result) return null;

	const { version, notes = '' } = result.nextRelease;
	return { version, notes: notes.trim() };
}
