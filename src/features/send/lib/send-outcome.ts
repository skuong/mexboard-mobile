import type { PostClipOutcome } from '@/features/sync/lib/post-clip';

/** How sending a clip went, from the Send sheet or the Send clipboard tile. */
export type SendOutcome =
	| PostClipOutcome
	/** This phone has no usable key yet, such as while it waits for approval. */
	| 'encryption-not-ready'
	| 'too-long';
