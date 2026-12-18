import { describe, expect, it } from 'vitest';
import { parseServerMessage } from '@/features/sync/lib/parse-server-message';

const offer = {
	id: 'transfer-1',
	fromDeviceId: 'desktop-1',
	sealedManifest: 'v1.key.body',
	files: [{ sealedSize: 140, chunkCount: 1 }],
	createdAt: 1,
	expiresAt: 2,
};

describe('file messages from the server', () => {
	it('reads an offer, a withdrawal and a delivery', () => {
		expect(parseServerMessage(JSON.stringify({ v: 1, type: 'file-offer', offer }))).toEqual({
			v: 1,
			type: 'file-offer',
			offer,
		});
		expect(
			parseServerMessage(JSON.stringify({ v: 1, type: 'file-withdrawn', transferId: 't' })),
		).toEqual({ v: 1, type: 'file-withdrawn', transferId: 't' });
		expect(
			parseServerMessage(
				JSON.stringify({
					type: 'file-delivery',
					transferId: 't',
					deviceId: 'd',
					outcome: 'received',
				}),
			),
		).toEqual({ v: 1, type: 'file-delivery', transferId: 't', deviceId: 'd', outcome: 'received' });
	});

	it('ignores malformed ones', () => {
		const badOffer = { ...offer, files: [{ sealedSize: '140', chunkCount: 1 }] };
		expect(parseServerMessage(JSON.stringify({ type: 'file-offer', offer: badOffer }))).toBeNull();
		expect(
			parseServerMessage(
				JSON.stringify({ type: 'file-delivery', transferId: 't', deviceId: 'd', outcome: 'lost' }),
			),
		).toBeNull();
	});
});
