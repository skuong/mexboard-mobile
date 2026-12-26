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
