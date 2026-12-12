import type { Clip, ClipDirection, ClipKind } from '@/features/clipboard/clip';
import { openClipDatabase } from '@/features/clipboard/lib/open-clip-database';

/** Older clips are deleted as new ones are saved. */
const MAX_SAVED_CLIPS = 500;

/** A row of the `clips` table, with its snake_case column names. */
type ClipDatabaseRow = {
	id: string;
	content: string;
	kind: ClipKind;
	direction: ClipDirection;
	from_device_id: string | null;
	created_at: number;
};

function toClip(row: ClipDatabaseRow): Clip {
	return {
		id: row.id,
		content: row.content,
		kind: row.kind,
		direction: row.direction,
		fromDeviceId: row.from_device_id,
		createdAt: row.created_at,
	};
}

/** Newest first. */
export async function loadClipHistory(): Promise<Clip[]> {
	const database = await openClipDatabase();
	const rows = await database.getAllAsync<ClipDatabaseRow>(
		'SELECT * FROM clips ORDER BY created_at DESC LIMIT ?',
		MAX_SAVED_CLIPS,
	);
	return rows.map(toClip);
}

/**
 * Saves a clip. An older clip with the same content is replaced, so it moves to the top,
 * and the oldest clips beyond MAX_SAVED_CLIPS are deleted.
 */
export async function saveClip(clip: Clip): Promise<void> {
	const database = await openClipDatabase();
	await database.withTransactionAsync(async () => {
		await database.runAsync('DELETE FROM clips WHERE content = ?', clip.content);
		await database.runAsync(
			`INSERT INTO clips (id, content, kind, direction, from_device_id, created_at)
			VALUES (?, ?, ?, ?, ?, ?)`,
			clip.id,
			clip.content,
			clip.kind,
			clip.direction,
			clip.fromDeviceId,
			clip.createdAt,
		);
		await database.runAsync(
			'DELETE FROM clips WHERE id NOT IN (SELECT id FROM clips ORDER BY created_at DESC LIMIT ?)',
			MAX_SAVED_CLIPS,
		);
	});
}

export async function deleteClip(id: string): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync('DELETE FROM clips WHERE id = ?', id);
}

export async function deleteAllClips(): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync('DELETE FROM clips');
}
