import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

/** Values for the `?` in a query, one by one or in an array, as expo-sqlite takes them. */
type Params = (SQLInputValue | SQLInputValue[])[];

/** Stands in for expo-sqlite in unit tests: a real SQLite database, in memory. */
export async function openDatabaseAsync(_name: string) {
	const database = new DatabaseSync(':memory:');

	return {
		execAsync: async (source: string) => database.exec(source),
		runAsync: async (source: string, ...params: Params) =>
			database.prepare(source).run(...params.flat()),
		getAllAsync: async (source: string, ...params: Params) =>
			database.prepare(source).all(...params.flat()),
		getFirstAsync: async (source: string, ...params: Params) =>
			database.prepare(source).get(...params.flat()) ?? null,
		withTransactionAsync: async (task: () => Promise<void>) => {
			database.exec('BEGIN');
			try {
				await task();
				database.exec('COMMIT');
			} catch (error) {
				database.exec('ROLLBACK');
				throw error;
			}
		},
	};
}
