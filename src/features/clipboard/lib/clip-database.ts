import type { Clip, ClipDirection, ClipKind } from '@/features/clipboard/clip';
import { openClipDatabase, UNKNOWN_ACCOUNT_ID } from '@/features/clipboard/lib/open-clip-database';

const MAX_SAVED_UNPINNED_CLIPS = 500;

const IS_VISIBLE_TO_ACCOUNT = '(account_id IS NULL OR account_id IS ?)';

type ClipDatabaseRow = {
	id: string;
	content: string;
	kind: ClipKind;
	direction: ClipDirection;
	from_device_id: string | null;
	created_at: number;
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

export async function loadClipHistory(accountId: string | null): Promise<Clip[]> {
	const database = await openClipDatabase();
	const rows = await database.getAllAsync<ClipDatabaseRow>(
		`SELECT * FROM clips WHERE ${IS_VISIBLE_TO_ACCOUNT} ORDER BY created_at DESC`,
		[accountId],
	);
	return rows.map(toClip);
}

export async function claimClipsOfUnknownAccount(accountId: string): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync(
		'UPDATE clips SET account_id = ? WHERE account_id = ?',
		accountId,
		UNKNOWN_ACCOUNT_ID,
	);
}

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

export async function deleteVisibleClips(accountId: string | null): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync(`DELETE FROM clips WHERE ${IS_VISIBLE_TO_ACCOUNT}`, [accountId]);
}

export async function keepClipsWithoutAccount(accountId: string): Promise<void> {
	const database = await openClipDatabase();
	await database.runAsync('UPDATE clips SET account_id = NULL WHERE account_id = ?', accountId);
}
