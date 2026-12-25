import { File } from 'expo-file-system';
import Storage from 'expo-sqlite/kv-store';
import { useFilesToSendStore } from '@/features/file-transfers/files-to-send-store';
import type { FileToSend } from '@/features/file-transfers/lib/file-to-send';
import { type SendKind, useSendSheetStore } from '../send-sheet-store';

const STORAGE_KEY = 'mexboard-unfinished-send';

/** After this long, coming back to it would surprise more than help. */
const KEPT_FOR_MS = 24 * 60 * 60 * 1000;

/** What someone was about to send when they had to sign in. */
type UnfinishedSend = { kind: SendKind; text: string; files: FileToSend[] };

function parseUnfinishedSend(saved: string | null): UnfinishedSend | null {
	if (!saved) return null;
	const { keptAt, ...unfinishedSend } = JSON.parse(saved) as UnfinishedSend & { keptAt: number };
	return Date.now() - keptAt > KEPT_FOR_MS ? null : unfinishedSend;
}

/**
 * Keeps what's in the Send sheet while the person signs in. The sheet stays open under the
 * sign-in screen, but the phone may close the app while they look for the emailed link.
 */
export async function keepUnfinishedSend(): Promise<void> {
	const { kind, text } = useSendSheetStore.getState();
	const { files } = useFilesToSendStore.getState();
	const unfinishedSend: UnfinishedSend = { kind, text, files };
	await Storage.setItemAsync(
		STORAGE_KEY,
		JSON.stringify({ ...unfinishedSend, keptAt: Date.now() }),
	);
}

export async function forgetUnfinishedSend(): Promise<void> {
	await Storage.removeItemAsync(STORAGE_KEY);
}

/** Returns what was kept, once, without files the phone has cleared since. */
export async function takeUnfinishedSend(): Promise<UnfinishedSend | null> {
	const unfinishedSend = parseUnfinishedSend(await Storage.getItemAsync(STORAGE_KEY));
	if (!unfinishedSend) return null;
	await forgetUnfinishedSend();
	return {
		...unfinishedSend,
		files: unfinishedSend.files.filter((file) => new File(file.uri).exists),
	};
}

/** The files that are kept, so that cleaning up on start leaves their copies alone. */
export function listUnfinishedFiles(): FileToSend[] {
	return parseUnfinishedSend(Storage.getItemSync(STORAGE_KEY))?.files ?? [];
}
