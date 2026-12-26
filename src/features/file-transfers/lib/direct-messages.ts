import type { SealedTransfer } from './file-transfer-api';

/**
 * Must match the desktop app's file_transfers/direct/messages.rs. Both devices are
 * named inside, since the server could pass a message to or from another one.
 */
export type DirectAsk = {
	kind: 'direct-files-ask';
	fromDeviceId: string;
	toDeviceId: string;
	transfer: SealedTransfer;
};

export type DirectOffer = {
	fromDeviceId: string;
	toDeviceId: string;
	transfer: SealedTransfer;
	endpoint: DirectEndpoint;
};

/** The computer then sends the files through the server. */
export type DirectDecline = {
	kind: 'direct-files-decline';
	fromDeviceId: string;
	toDeviceId: string;
	transferId: string;
};

export type DirectEndpoint = {
	deviceId: string;
	addresses: string[];
	port: number;
	certificateSha256: string;
	token: string;
};

export type DirectAnswer = {
	fromDeviceId: string;
	toDeviceId: string;
	transferId: string;
	endpoint: DirectEndpoint | null;
};

function isText(value: unknown): value is string {
	return typeof value === 'string';
}

function parseEndpoint(deviceId: string, body: Record<string, unknown>): DirectEndpoint | null {
	const { addresses, port, certificateSha256, token } = body;
	if (!Array.isArray(addresses) || !addresses.every(isText)) return null;
	if (typeof port !== 'number' || !isText(certificateSha256) || !isText(token)) return null;
	return { deviceId, addresses, port, certificateSha256, token };
}

function isSealedTransfer(value: unknown): value is SealedTransfer {
	if (typeof value !== 'object' || value === null) return false;
	const { id, sealedManifest, files } = value as Record<string, unknown>;
	return isText(id) && isText(sealedManifest) && Array.isArray(files);
}

export function parseDirectOffer(body: unknown): DirectOffer | null {
	if (typeof body !== 'object' || body === null) return null;
	const message = body as Record<string, unknown>;
	const { kind, fromDeviceId, toDeviceId, transfer } = message;
	if (kind !== 'direct-files-offer' || !isText(fromDeviceId) || !isText(toDeviceId)) return null;
	const endpoint = parseEndpoint(fromDeviceId, message);
	if (!endpoint || !isSealedTransfer(transfer)) return null;
	return { fromDeviceId, toDeviceId, transfer, endpoint };
}

export function parseDirectAnswer(body: unknown): DirectAnswer | null {
	if (typeof body !== 'object' || body === null) return null;
	const message = body as Record<string, unknown>;
	const isAnswer =
		message.kind === 'direct-files-accept' || message.kind === 'direct-files-decline';
	const { fromDeviceId, toDeviceId, transferId } = message;
	if (!isAnswer || !isText(fromDeviceId) || !isText(toDeviceId) || !isText(transferId)) return null;
	const endpoint =
		message.kind === 'direct-files-accept' ? parseEndpoint(fromDeviceId, message) : null;
	return { fromDeviceId, toDeviceId, transferId, endpoint };
}
