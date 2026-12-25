import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

/** Marks clips from before the app recorded accounts, until the next account to sign in gets them. */
export const UNKNOWN_ACCOUNT_ID = 'unknown-account';

/**
 * Schema changes, applied in order. The database remembers how many have run in
 * `PRAGMA user_version`. Only ever append: an installed app may be on any step.
 */
const MIGRATIONS = [
	`CREATE TABLE IF NOT EXISTS clips (
		id TEXT PRIMARY KEY NOT NULL,
		content TEXT NOT NULL,
		kind TEXT NOT NULL,
		direction TEXT NOT NULL,
		created_at INTEGER NOT NULL
	);
	CREATE INDEX IF NOT EXISTS clips_created_at ON clips (created_at DESC);`,
	'ALTER TABLE clips ADD COLUMN from_device_id TEXT;',
	'ALTER TABLE clips ADD COLUMN is_pinned INTEGER NOT NULL DEFAULT 0;',
	`ALTER TABLE clips ADD COLUMN account_id TEXT;
	UPDATE clips SET account_id = '${UNKNOWN_ACCOUNT_ID}';`,
];

async function runPendingMigrations(database: SQLiteDatabase) {
	const result = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
	const appliedCount = result?.user_version ?? 0;

	for (let index = appliedCount; index < MIGRATIONS.length; index++) {
		await database.withTransactionAsync(async () => {
			await database.execAsync(MIGRATIONS[index]);
			await database.execAsync(`PRAGMA user_version = ${index + 1}`);
		});
	}
}

let databasePromise: Promise<SQLiteDatabase> | null = null;

/** The clip history database, opened and brought up to date on first use. */
export function openClipDatabase(): Promise<SQLiteDatabase> {
	databasePromise ??= openDatabaseAsync('mexboard.db').then(async (database) => {
		await runPendingMigrations(database);
		return database;
	});
	return databasePromise;
}
