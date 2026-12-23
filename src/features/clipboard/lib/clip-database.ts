import type { Clip, ClipDirection, ClipKind } from '@/features/clipboard/clip';
import { openClipDatabase } from '@/features/clipboard/lib/open-clip-database';

/** Older unpinned clips are deleted as new ones are saved. Pinned clips are always kept. */
const MAX_SAVED_UNPINNED_CLIPS = 500;

/** A row of the `clips` table, with its snake_case column names. */
type ClipDatabaseRow = {
	id: string;
	content: string;
	kind: ClipKind;
	direction: ClipDirection;
	from_device_id: string | null;
	created_at: number;
	/** SQLite has no boolean type: 1 or 0. */
	is_pinned: number;
};

function toClip(row: ClipDatabaseRow): Clip {
	return {
		id: row.id,
		content: row.content,
		kind: row.kind,
		direction: row.direction,
		fromDeviceId: row.from_device_id,
		createdAt: row.created_at,
		isPinned: row.is_pinned === 1,
	};
}

/** Newest first. */
export async function loadClipHistory(): Promise<Clip[]> {
	const database = await openClipDatabase();
	const rows = await database.getAllAsync<ClipDatabaseRow>(
		'SELECT * FROM clips ORDER BY created_at DESC',
	);
	return rows.map(toClip);
}

/**
 * Saves a clip. An older clip with the same content is replaced, so it moves to the top,
 * and the oldest unpinned clips beyond MAX_SAVED_UNPINNED_CLIPS are deleted.
 */
export async function saveClip(clip: Clip): Promise<void> {
	const database = await openClipDatabase();
	await database.withTransactionAsync(async () => {
		await database.runAsync('DELETE FROM clips WHERE content = ?', clip.content);
		await database.runAsync(
			`INSERT INTO clips (id, content, kind, direction, from_device_id, created_at, is_pinned)
			VALUES (?, ?, ?, ?, ?, ?, ?)`,
			clip.id,
			clip.content,
			clip.kind,
			clip.direction,
			clip.fromDeviceId,
			clip.createdAt,
			clip.isPinned ? 1 : 0,
		);
		await database.runAsync(
			`DELETE FROM clips WHERE is_pinned = 0 AND id NOT IN
			(SELECT id FROM clips WHERE is_pinned = 0 ORDER BY created_at DESC LIMIT ?)`,
			MAX_SAVED_UNPINNED_CLIPS,
		);
	});
}

export async function setClipPinned(id: string, isPinned: boolean): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync('UPDATE clips SET is_pinned = ? WHERE id = ?', isPinned ? 1 : 0, id);
}

export async function deleteClip(id: string): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync('DELETE FROM clips WHERE id = ?', id);
}

export async function deleteAllClips(): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync('DELETE FROM clips');
}
