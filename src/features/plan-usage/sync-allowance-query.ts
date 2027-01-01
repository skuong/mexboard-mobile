import { queryOptions } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch } from '@/lib/api-fetch';

export type SyncAllowance = {
	plan: 'free' | 'focus';
	limits: {
		clipsPerDay: number | null;
		fileBytesPerMonth: number | null;
		largestFileBytes: number;
		waitingFileBytes: number;
	};
	used: {
		clipsToday: number;
		fileBytesThisMonth: number;
		waitingFileBytes: number;
	};
};

export function syncAllowanceQuery(sessionToken: string) {
	return queryOptions({
		queryKey: [QUERY_KEYS.SYNC_ALLOWANCE, sessionToken],
		queryFn: () => apiFetch<SyncAllowance>('/api/sync-allowance', sessionToken),
	});
}
