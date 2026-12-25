import { useEffect } from 'react';
import { returnToUnfinishedSend } from '../lib/return-to-unfinished-send';

/** Goes back, once signed in, to a send that signing in interrupted. */
export function useReturnToUnfinishedSend() {
	useEffect(() => {
		returnToUnfinishedSend().catch((error) =>
			console.warn('Returning to an unfinished send failed', error),
		);
	}, []);
}
