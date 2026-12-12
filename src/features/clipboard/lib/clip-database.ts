import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import type { Clip, ClipDirection, ClipKind } from '@/features/clipboard/clip';

const HISTORY_LIMIT = 500;

const CREATE_TABLES = `
	CREATE TABLE IF NOT EXISTS clips (
		id TEXT PRIMARY KEY NOT NULL,
		content TEXT NOT NULL,
		kind TEXT NOT NULL,
		direction TEXT NOT NULL,
		created_at INTEGER NOT NULL
	);
	CREATE INDEX IF NOT EXISTS clips_created_at ON clips (created_at DESC);
`;

let databasePromise: Promise<SQLiteDatabase> | null = null;

/** Opens the database and creates the table on first use. */
function getDatabase(): Promise<SQLiteDatabase> {
	databasePromise ??= openDatabaseAsync('mexboard.db').then(async (database) => {
		await database.execAsync(CREATE_TABLES);
		return database;
	});
	return databasePromise;
}

type ClipRow = {
	id: string;
	content: string;
	kind: ClipKind;
	direction: ClipDirection;
	created_at: number;
};

function toClip(row: ClipRow): Clip {
	return {
		id: row.id,
		content: row.content,
		kind: row.kind,
		direction: row.direction,
		createdAt: row.created_at,
	};
}

/** Newest first. */
export async function loadClipHistory(): Promise<Clip[]> {
	const database = await getDatabase();
	const rows = await database.getAllAsync<ClipRow>(
		'SELECT * FROM clips ORDER BY created_at DESC LIMIT ?',
		HISTORY_LIMIT,
	);
	return rows.map(toClip);
}

/** Saves a clip. An older clip with the same content is replaced, so it moves to the top. */
export async function saveClip(clip: Clip): Promise<void> {
	const database = await getDatabase();
	await database.withTransactionAsync(async () => {
		await database.runAsync('DELETE FROM clips WHERE content = ?', clip.content);
		await database.runAsync(
			'INSERT INTO clips (id, content, kind, direction, created_at) VALUES (?, ?, ?, ?, ?)',
			clip.id,
			clip.content,
			clip.kind,
			clip.direction,
			clip.createdAt,
		);
	});
}

export async function deleteClip(id: string): Promise<void> {
	const database = await getDatabase();
	await database.runAsync('DELETE FROM clips WHERE id = ?', id);
}

export async function deleteAllClips(): Promise<void> {
	const database = await getDatabase();
	await database.runAsync('DELETE FROM clips');
}
