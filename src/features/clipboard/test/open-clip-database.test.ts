import { openDatabaseAsync } from 'expo-sqlite';
import { describe, expect, it, vi } from 'vitest';
import { loadClipHistory } from '@/features/clipboard/lib/clip-database';
import { UNKNOWN_ACCOUNT_ID } from '@/features/clipboard/lib/open-clip-database';

vi.mock('expo-sqlite', async (importOriginal) => {
	const original = await importOriginal<typeof import('expo-sqlite')>();
	/** The database version 1.1.0 of the app left behind, with a clip in it. */
	const openOldDatabase = async (name: string) => {
		const database = await original.openDatabaseAsync(name);
		await database.execAsync(`CREATE TABLE clips (id TEXT PRIMARY KEY NOT NULL, content TEXT NOT NULL,
			kind TEXT NOT NULL, direction TEXT NOT NULL, created_at INTEGER NOT NULL,
			from_device_id TEXT, is_pinned INTEGER NOT NULL DEFAULT 0);
			INSERT INTO clips VALUES ('old', 'from my laptop', 'text', 'received', 1, 'laptop', 1);
			PRAGMA user_version = 3;`);
		return database;
	};
	return { openDatabaseAsync: vi.fn(openOldDatabase) };
});

describe('updating the clip database of version 1.1.0', () => {
	it('keeps its clips, for the next account to sign in', async () => {
		expect(await loadClipHistory(null)).toEqual([]);
		expect(await loadClipHistory(UNKNOWN_ACCOUNT_ID)).toMatchObject([
			{ content: 'from my laptop', isPinned: true, accountId: UNKNOWN_ACCOUNT_ID },
		]);
		expect(openDatabaseAsync).toHaveBeenCalledOnce();
	});
});
