import type { DirectProblem } from './direct-problem';

export type DirectReceiveEnd = { isSettled: true } | { isSettled: false; problem?: DirectProblem };
