import { execFileSync } from 'node:child_process';

export type HeadCommit = {
	shortHash: string;
	committedAt: Date;
};

/** The commit being built. */
export function readHeadCommit(): HeadCommit {
	const output = execFileSync('git', ['log', '-1', '--format=%h %ct'], { encoding: 'utf-8' });
	const [shortHash, committedAtSeconds] = output.trim().split(' ');
	return { shortHash, committedAt: new Date(Number(committedAtSeconds) * 1000) };
}
