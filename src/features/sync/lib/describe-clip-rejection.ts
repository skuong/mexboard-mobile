export const DAILY_LIMIT_REASON = 'daily-limit';

const EXPLANATIONS: Record<string, string> = {
	[DAILY_LIMIT_REASON]:
		"You've used today's synced clips. They start again at midnight UTC. See Usage in Settings.",
	'encryption-required': 'Your account only takes encrypted clips. Turn encryption on in Settings.',
	'wrong-key': 'This phone has an old Encryption key. Get the new one in Settings.',
};

export function describeClipRejection(reason: string): string {
	return EXPLANATIONS[reason] ?? `Mexboard refused it (${reason}).`;
}
