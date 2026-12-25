import type { Clip, ClipDirection, ClipKind } from '@/features/clipboard/clip';
import { openClipDatabase, UNKNOWN_ACCOUNT_ID } from '@/features/clipboard/lib/open-clip-database';

/**
 * Older unpinned clips are deleted as new ones are saved, counted apart for each account and
 * for clips added signed out. Pinned clips are always kept.
 */
const MAX_SAVED_UNPINNED_CLIPS = 500;

/**
 * The clips someone can see: their account's and the ones added signed out. Takes the account
 * id, or null while signed out. In SQLite, IS also compares with null.
 */
const IS_VISIBLE_TO_ACCOUNT = '(account_id IS NULL OR account_id IS ?)';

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
	account_id: string | null;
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
		accountId: row.account_id,
	};
}

/** The clips an account can see, or someone signed out for null, newest first. */
export async function loadClipHistory(accountId: string | null): Promise<Clip[]> {
	const database = await openClipDatabase();
	const rows = await database.getAllAsync<ClipDatabaseRow>(
		`SELECT * FROM clips WHERE ${IS_VISIBLE_TO_ACCOUNT} ORDER BY created_at DESC`,
		[accountId],
	);
	return rows.map(toClip);
}

/** Gives an account the clips from before the app recorded accounts. */
export async function claimClipsOfUnknownAccount(accountId: string): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync(
		'UPDATE clips SET account_id = ? WHERE account_id = ?',
		accountId,
		UNKNOWN_ACCOUNT_ID,
	);
}

/**
 * Saves a clip. An older clip with the same content is replaced, so it moves to the top,
 * and the oldest unpinned clips beyond MAX_SAVED_UNPINNED_CLIPS are deleted. Clips of other
 * accounts are left alone.
 */
export async function saveClip(clip: Clip, visibleToAccountId: string | null): Promise<void> {
	const database = await openClipDatabase();
	await database.withTransactionAsync(async () => {
		await database.runAsync(
			`DELETE FROM clips WHERE content = ? AND ${IS_VISIBLE_TO_ACCOUNT}`,
			clip.content,
			visibleToAccountId,
		);
		await database.runAsync(
			`INSERT INTO clips
			(id, content, kind, direction, from_device_id, created_at, is_pinned, account_id)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
			clip.id,
			clip.content,
			clip.kind,
			clip.direction,
			clip.fromDeviceId,
			clip.createdAt,
			clip.isPinned ? 1 : 0,
			clip.accountId,
		);
		await database.runAsync(
			`DELETE FROM clips WHERE is_pinned = 0 AND account_id IS ? AND id NOT IN
			(SELECT id FROM clips WHERE is_pinned = 0 AND account_id IS ?
			ORDER BY created_at DESC LIMIT ?)`,
			clip.accountId,
			clip.accountId,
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

/** Deletes the clips an account can see, or someone signed out for null. */
export async function deleteVisibleClips(accountId: string | null): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync(`DELETE FROM clips WHERE ${IS_VISIBLE_TO_ACCOUNT}`, [accountId]);
}

/** Deletes an account's clips and keeps the ones added signed out. */
export async function deleteAccountClips(accountId: string): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync('DELETE FROM clips WHERE account_id = ?', accountId);
}
