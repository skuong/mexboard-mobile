import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/**
 * Unit tests for code that doesn't need a phone, such as the encryption
 * helpers. expo-crypto, expo-sqlite and mexboard-zstd are native, so tests use
 * Node's crypto, SQLite and zstd in their place.
 */
export default defineConfig({
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
			'expo-crypto': fileURLToPath(new URL('./test/expo-crypto-for-tests.ts', import.meta.url)),
			'expo-sqlite/kv-store': fileURLToPath(
				new URL('./test/expo-sqlite-kv-store-for-tests.ts', import.meta.url),
			),
			'expo-sqlite': fileURLToPath(new URL('./test/expo-sqlite-for-tests.ts', import.meta.url)),
			'mexboard-zstd': fileURLToPath(new URL('./test/mexboard-zstd-for-tests.ts', import.meta.url)),
		},
	},
	test: { include: ['{src,config,scripts}/**/*.test.ts'] },
});
