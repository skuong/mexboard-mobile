import { appendFileSync } from 'node:fs';
import packageJson from '../../package.json' with { type: 'json' };
import { findNextRelease } from './next-release.ts';
import { getReleaseStep } from './release-step.ts';

const nextRelease = await findNextRelease();
const releasePlan = [
	`step=${getReleaseStep(packageJson.version, nextRelease?.version)}`,
	`version=${nextRelease?.version ?? ''}`,
].join('\n');

console.log(releasePlan);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${releasePlan}\n`);
