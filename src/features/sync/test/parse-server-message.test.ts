import { describe, expect, it } from 'vitest';
import { parseServerMessage } from '../lib/parse-server-message';

describe('parsing what the server sends', () => {
	it('hears that this phone was removed from the account', () => {
		expect(parseServerMessage('{"v":1,"type":"device-removed"}')).toEqual({
			v: 1,
			type: 'device-removed',
		});
	});
});
