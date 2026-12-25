import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SyncConnection } from '../lib/sync-connection';
import { FakeWebSocket } from './fake-web-socket';

const LONGEST_FIRST_RETRY_MS = 1_500;
const LONGEST_RETRY_MS = 30_500;

describe('the sync connection', () => {
	const onStatusChange = vi.fn();
	const onMessage = vi.fn();
	const createConnection = () =>
		new SyncConnection({
			url: 'wss://api.example.com/ws',
			bearerToken: 'session-token',
			onStatusChange,
			onMessage,
		});

	beforeEach(() => {
		vi.useFakeTimers();
		vi.stubGlobal('WebSocket', FakeWebSocket);
		FakeWebSocket.opened = [];
		onStatusChange.mockClear();
		onMessage.mockClear();
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('only sends while the socket is open', () => {
		const connection = createConnection();
		const clip = { content: 'hello', encrypted: false };
		connection.start();
		expect(connection.sendClip(clip)).toBe(false);

		FakeWebSocket.latest.open();

		expect(connection.sendClip(clip)).toBe(true);
		expect(FakeWebSocket.latest.sentFrames).toEqual([JSON.stringify({ type: 'clip', ...clip })]);
		expect(onStatusChange).toHaveBeenLastCalledWith('live');
	});

	it('passes on what it understands and ignores the rest', () => {
		createConnection().start();
		FakeWebSocket.latest.receive('{"v":1,"type":"encryption","keyId":null}');
		FakeWebSocket.latest.receive('{"v":9,"type":"from-the-future"}');
		FakeWebSocket.latest.receive('not json');
		expect(onMessage.mock.calls).toEqual([[{ v: 1, type: 'encryption', keyId: null }]]);
	});

	it('reconnects after the socket drops', () => {
		createConnection().start();
		FakeWebSocket.latest.open();
		FakeWebSocket.latest.close();
		expect(onStatusChange).toHaveBeenLastCalledWith('connecting');

		vi.advanceTimersByTime(LONGEST_FIRST_RETRY_MS);

		expect(FakeWebSocket.opened).toHaveLength(2);
	});

	it('waits longer after each failure, up to half a minute', () => {
		createConnection().start();
		for (let failure = 0; failure < 8; failure++) {
			FakeWebSocket.latest.close();
			vi.advanceTimersByTime(LONGEST_RETRY_MS);
		}
		expect(FakeWebSocket.opened).toHaveLength(9);

		FakeWebSocket.latest.close();
		vi.advanceTimersByTime(LONGEST_FIRST_RETRY_MS);

		expect(FakeWebSocket.opened).toHaveLength(9);
	});

	it('stays closed once stopped', () => {
		const connection = createConnection();
		connection.start();
		FakeWebSocket.latest.close();
		connection.stop();

		vi.advanceTimersByTime(LONGEST_RETRY_MS);

		expect(FakeWebSocket.opened).toHaveLength(1);
		expect(onStatusChange).toHaveBeenLastCalledWith('offline');
	});
});
