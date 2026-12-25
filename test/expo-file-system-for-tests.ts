import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/** Stands in for expo-file-system in unit tests: the parts the app uses, in a temporary folder. */
class Entry {
	readonly uri: string;

	constructor(...parts: (string | Entry)[]) {
		this.uri = join(...parts.map((part) => (typeof part === 'string' ? part : part.uri)));
	}

	get exists() {
		return existsSync(this.uri);
	}

	get parentDirectory() {
		return new Directory(dirname(this.uri));
	}

	delete() {
		rmSync(this.uri, { recursive: true });
	}
}

export class File extends Entry {
	get size() {
		return statSync(this.uri).size;
	}

	write(content: string) {
		writeFileSync(this.uri, content);
	}

	textSync() {
		return readFileSync(this.uri, 'utf8');
	}
}

export class Directory extends Entry {
	create() {
		mkdirSync(this.uri, { recursive: true });
	}

	list() {
		return readdirSync(this.uri, { withFileTypes: true }).map((entry) =>
			entry.isDirectory() ? new Directory(this, entry.name) : new File(this, entry.name),
		);
	}
}

const phoneStorage = mkdtempSync(join(tmpdir(), 'mexboard-tests-'));

export const Paths = {
	cache: new Directory(phoneStorage, 'cache'),
	document: new Directory(phoneStorage, 'document'),
};
