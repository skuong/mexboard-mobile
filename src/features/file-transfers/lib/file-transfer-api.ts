import { type FetchRequestInit, fetch } from 'expo/fetch';
import { getServerUrl } from '@/lib/server-url';
import { FileTransferError, SERVER_UNREACHABLE, UNNAMED_REASON } from './file-transfer-error';
import type { FileOffer, FileOfferOutcome, SealedFileSize } from './file-transfer-protocol';

// expo/fetch sends and reads binary bodies natively, without base64 through the bridge.

/** Who is asking: the signed-in session, and which of the user's devices this phone is. */
export type FileTransferClient = { sessionToken: string; deviceId: string };

const BASE = '/api/file-transfers';

/** Sends a request and returns the answer. Throws a FileTransferError unless it was stopped. */
async function send(client: FileTransferClient, path: string, init: FetchRequestInit = {}) {
	const url = `${getServerUrl()}${BASE}${path}`;
	let response: Awaited<ReturnType<typeof fetch>>;
	try {
		response = await fetch(url, {
			...init,
			headers: {
				Authorization: `Bearer ${client.sessionToken}`,
				'X-Mexboard-Device-Id': client.deviceId,
				...init.headers,
			},
		});
	} catch (error) {
		if (init.signal?.aborted) throw error;
		throw new FileTransferError(SERVER_UNREACHABLE, 0, { cause: error });
	}
	if (response.ok) return response;
	const body = (await response.json().catch(() => null)) as { reason?: string } | null;
	throw new FileTransferError(body?.reason ?? UNNAMED_REASON, response.status);
}

function sendJson(client: FileTransferClient, path: string, method: string, body: unknown) {
	return send(client, path, {
		method,
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json' },
	});
}

function chunkPath(transferId: string, fileIndex: number, chunkIndex: number): string {
	return `/${encodeURIComponent(transferId)}/files/${fileIndex}/chunks/${chunkIndex}`;
}

export type SealedTransfer = {
	id: string;
	sealedManifest: string;
	files: SealedFileSize[];
};

export type NewFileTransfer = SealedTransfer & { toDeviceIds: string[] };

export async function createTransfer(client: FileTransferClient, transfer: NewFileTransfer) {
	await sendJson(client, '', 'POST', transfer);
}

export async function uploadChunk(
	client: FileTransferClient,
	transferId: string,
	position: { fileIndex: number; chunkIndex: number },
	sealedChunk: Uint8Array<ArrayBuffer>,
	signal?: AbortSignal,
) {
	await send(client, chunkPath(transferId, position.fileIndex, position.chunkIndex), {
		method: 'PUT',
		body: sealedChunk,
		headers: { 'Content-Type': 'application/octet-stream' },
		signal,
	});
}

/** Offers the uploaded files to the chosen devices. */
export async function completeTransfer(client: FileTransferClient, transferId: string) {
	await sendJson(client, `/${encodeURIComponent(transferId)}/complete`, 'POST', {});
}

/** Stops an upload, or takes back files the devices haven't received yet. */
export async function cancelTransfer(client: FileTransferClient, transferId: string) {
	await send(client, `/${encodeURIComponent(transferId)}`, { method: 'DELETE' });
}

/** Files sent to this phone that it hasn't received or declined yet. */
export async function listOffers(client: FileTransferClient): Promise<FileOffer[]> {
	const response = await send(client, '');
	const { offers } = (await response.json()) as { offers: FileOffer[] };
	return offers;
}

export async function downloadChunk(
	client: FileTransferClient,
	transferId: string,
	position: { fileIndex: number; chunkIndex: number },
	signal?: AbortSignal,
): Promise<Uint8Array> {
	const response = await send(
		client,
		chunkPath(transferId, position.fileIndex, position.chunkIndex),
		{
			signal,
		},
	);
	return new Uint8Array(await response.arrayBuffer());
}

export async function finishOffer(
	client: FileTransferClient,
	transferId: string,
	outcome: FileOfferOutcome,
) {
	await sendJson(client, `/${encodeURIComponent(transferId)}/done`, 'POST', { outcome });
}
