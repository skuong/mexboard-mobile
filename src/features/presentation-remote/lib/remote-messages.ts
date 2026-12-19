/**
 * Messages between a presenting desktop and this phone working as its remote,
 * sent as sealed relay messages. Mirrors
 * src/features/presentation/remote/model/remote-messages.ts in skuong/mexboard.
 */

/** Where the deck is, the notes and the timer. The desktop sends it on every change. */
export type PresentationState = {
	kind: 'presentation-state';
	/** Changes with every presentation, so commands reach only this one. */
	sessionId: string;
	title: string;
	slideIndex: number;
	slideCount: number;
	clickIndex: number;
	/** The clicks after the slide first appears; 0 for a slide without any. */
	clickCount: number;
	/** What the next click or slide brings, or null at the end. */
	nextLabel: string | null;
	notes: string;
	timer: { elapsedMs: number; paused: boolean };
	/** A small PNG of the slide as it shows now, as a data URL, or null. */
	slideImage: string | null;
};

export type DesktopMessage = PresentationState | { kind: 'presentation-ended'; sessionId: string };

export type RemoteCommand = 'next' | 'previous';

/** What this phone sends: "is anyone presenting?", a command, or where the laser points. */
export type PhoneMessage =
	| { kind: 'presentation-hello' }
	| { kind: 'presentation-command'; sessionId: string; command: RemoteCommand }
	| {
			kind: 'presentation-laser';
			sessionId: string;
			/** From 0 to 1 across and down the slide; null when the finger lifts. */
			point: { x: number; y: number } | null;
	  };

const isCount = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;

function isPresentationState(message: Record<string, unknown>): boolean {
	const timer = message.timer as Record<string, unknown> | null | undefined;
	return (
		typeof message.sessionId === 'string' &&
		typeof message.title === 'string' &&
		isCount(message.slideIndex) &&
		isCount(message.slideCount) &&
		isCount(message.clickIndex) &&
		isCount(message.clickCount) &&
		(message.nextLabel === null || typeof message.nextLabel === 'string') &&
		typeof message.notes === 'string' &&
		typeof timer?.elapsedMs === 'number' &&
		typeof timer?.paused === 'boolean' &&
		(message.slideImage === null ||
			(typeof message.slideImage === 'string' && message.slideImage.startsWith('data:image/png;')))
	);
}

/** The message, or null for anything this version of the app doesn't understand. */
export function parseDesktopMessage(body: unknown): DesktopMessage | null {
	if (typeof body !== 'object' || body === null) return null;
	const message = body as Record<string, unknown>;
	if (message.kind === 'presentation-state' && isPresentationState(message)) {
		return message as PresentationState;
	}
	if (message.kind === 'presentation-ended' && typeof message.sessionId === 'string') {
		return { kind: 'presentation-ended', sessionId: message.sessionId };
	}
	return null;
}
