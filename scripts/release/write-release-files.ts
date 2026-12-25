import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import packageJson from '../../package.json' with { type: 'json' };
import { addToChangelog } from './changelog.ts';
import { findNextRelease } from './next-release.ts';

const CHANGELOG_FILE = 'CHANGELOG.md';

const nextRelease = await findNextRelease();
if (!nextRelease) throw new Error('No commit since the last release needs a new one');

const releasedPackage = { ...packageJson, version: nextRelease.version };
writeFileSync('package.json', `${JSON.stringify(releasedPackage, null, '\t')}\n`);

const changelog = existsSync(CHANGELOG_FILE) ? readFileSync(CHANGELOG_FILE, 'utf-8') : '';
writeFileSync(CHANGELOG_FILE, addToChangelog(changelog, nextRelease.notes));
