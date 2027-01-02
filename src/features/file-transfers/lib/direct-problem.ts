export type DirectProblem = 'vpn-on-phone' | 'another-network' | 'no-answer' | 'broken-off';

const CAUSES: Record<DirectProblem, (computerName: string) => string> = {
	'vpn-on-phone': () =>
		"because this phone's VPN blocks your own network. To send directly, allow local network access in the VPN app.",
	'another-network': (name) => `because ${name} is on another network.`,
	'no-answer': (name) =>
		`because ${name} didn't answer on your network. A VPN or firewall on ${name} may be blocking it.`,
	'broken-off': (name) => `because the connection to ${name} broke off.`,
};

export function explainServerRoute(
	problem: DirectProblem,
	computerName: string,
	isSent: boolean,
): string {
	const cause = CAUSES[problem](computerName);
	if (isSent) return `Went through the server, ${cause}`;
	const isStartingOver = problem === 'broken-off';
	return `${isStartingOver ? 'Starting again' : 'Going'} through the server, ${cause}`;
}
