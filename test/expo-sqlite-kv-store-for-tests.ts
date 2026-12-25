const items = new Map<string, string>();

/** Stands in for expo-sqlite/kv-store in unit tests, kept in memory. */
export default {
	getItemSync: (key: string) => items.get(key) ?? null,
	getItemAsync: async (key: string) => items.get(key) ?? null,
	setItemAsync: async (key: string, value: string) => void items.set(key, value),
	removeItemAsync: async (key: string) => items.delete(key),
};
