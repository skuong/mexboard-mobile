import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sent: unknown[] = [];
vi.mock('@/features/relay/lib/send-relay', () => ({
	sendRelayMessage: (body: unknown) => {
		sent.push(body);
		return true;
	},
}));
vi.mock('../remote-store', () => ({
	useRemoteStore: {
		getState: () => ({ presentation: { deviceId: 'laptop', state: { sessionId: 'session' } } }),
	},
}));

const { sendLaserOff, sendLaserPoint } = await import('../lib/remote-commands');
const points = () => sent.map((message) => (message as { point: unknown }).point);

describe('laser messages', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		sent.length = 0;
		sendLaserOff();
		sent.length = 0;
		vi.advanceTimersByTime(1_000);
	});
	afterEach(() => vi.useRealTimers());

	it('sends the newest of fast moves once the wait is over', () => {
		sendLaserPoint({ x: 0.1, y: 0.1 });
		sendLaserPoint({ x: 0.2, y: 0.2 });
		sendLaserPoint({ x: 0.3, y: 0.3 });
		expect(points()).toEqual([{ x: 0.1, y: 0.1 }]);
		vi.advanceTimersByTime(40);
		expect(points()).toEqual([
			{ x: 0.1, y: 0.1 },
			{ x: 0.3, y: 0.3 },
		]);
	});

	it('turns the laser off at once and drops a move still waiting', () => {
		sendLaserPoint({ x: 0.1, y: 0.1 });
		sendLaserPoint({ x: 0.2, y: 0.2 });
		sendLaserOff();
		vi.advanceTimersByTime(100);
		expect(points()).toEqual([{ x: 0.1, y: 0.1 }, null]);
	});
});
