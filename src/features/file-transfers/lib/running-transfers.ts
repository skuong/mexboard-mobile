/** Lets a transfer that is uploading or downloading be stopped from the screen showing it. */
const controllers = new Map<string, AbortController>();

export function startRunningTransfer(id: string): AbortSignal {
	const controller = new AbortController();
	controllers.set(id, controller);
	return controller.signal;
}

export function endRunningTransfer(id: string) {
	controllers.delete(id);
}

/** Stops every upload and download, such as when the account they belong to signs out. */
export function stopAllRunningTransfers() {
	for (const controller of controllers.values()) controller.abort();
}

/** Returns false when the transfer isn't running here. */
export function stopRunningTransfer(id: string): boolean {
	const controller = controllers.get(id);
	controller?.abort();
	return !!controller;
}
