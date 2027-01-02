import type { OutgoingTransfer } from '../file-transfer-store';
import type { DirectProblem } from './direct-problem';

type ServerRouteReason = { computerId: string; problem: DirectProblem };

export function listServerRouteReasons(transfer: OutgoingTransfer): ServerRouteReason[] {
	const hasEndedWithoutSending = transfer.status === 'failed' || transfer.status === 'cancelled';
	if (transfer.isDirect || hasEndedWithoutSending) return [];
	return Object.entries(transfer.directProblems).map(([computerId, problem]) => ({
		computerId,
		problem,
	}));
}
