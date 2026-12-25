/** Stands in for React Native's WebSocket, so a test decides when it opens, closes or receives. */
export class FakeWebSocket {
	static readonly OPEN = 1;
	static opened: FakeWebSocket[] = [];

	readyState = 0;
	readonly sentFrames: string[] = [];
	onopen: (() => void) | null = null;
	onclose: (() => void) | null = null;
	onmessage: ((event: { data: string }) => void) | null = null;

	constructor() {
		FakeWebSocket.opened.push(this);
	}

	static get latest(): FakeWebSocket {
		return FakeWebSocket.opened[FakeWebSocket.opened.length - 1];
	}

	send(frame: string) {
		this.sentFrames.push(frame);
	}

	open() {
		this.readyState = FakeWebSocket.OPEN;
		this.onopen?.();
	}

	receive(frame: string) {
		this.onmessage?.({ data: frame });
	}

	close() {
		this.readyState = 3;
		this.onclose?.();
	}
}
