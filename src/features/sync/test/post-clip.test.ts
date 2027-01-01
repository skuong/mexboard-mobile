import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postClip } from '../lib/post-clip';

vi.mock('@/features/devices/lib/device-id', () => ({ getDeviceId: async () => 'phone-1' }));

const clip = { content: 'hello', encrypted: false, toDeviceIds: ['desktop-1'] };

function answerWith(status: number, body: object | null = null) {
	const fetchMock = vi.fn(async (_url: string, _request: RequestInit) => {
		return new Response(body && JSON.stringify(body), { status });
	});
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

describe('sending a clip over HTTP', () => {
	beforeEach(() => vi.stubEnv('EXPO_PUBLIC_BETTER_AUTH_URL', 'https://api.example.com/'));
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	it('posts the clip as this phone, with the session', async () => {
		const fetchMock = answerWith(200);

		expect(await postClip('session-token', clip)).toBe('sent');

		const [url, request] = fetchMock.mock.calls[0];
		expect(url).toBe('https://api.example.com/api/clips');
		expect(request.headers).toMatchObject({
			Authorization: 'Bearer session-token',
			'X-Mexboard-Device-Id': 'phone-1',
		});
		expect(JSON.parse(String(request.body))).toEqual(clip);
	});

	it('tells an ended session from a refused clip', async () => {
		answerWith(401);
		expect(await postClip('session-token', clip)).toBe('signed-out');
		answerWith(413);
		expect(await postClip('session-token', clip)).toBe('refused');
	});

	it("knows when the plan's clips for today are used up", async () => {
		answerWith(409, { reason: 'daily-limit' });
		expect(await postClip('session-token', clip)).toBe('daily-limit');
		answerWith(409, { reason: 'wrong-key' });
		expect(await postClip('session-token', clip)).toBe('refused');
	});

	it("is offline when the server can't be reached", async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network request failed')));
		expect(await postClip('session-token', clip)).toBe('offline');
	});
});
