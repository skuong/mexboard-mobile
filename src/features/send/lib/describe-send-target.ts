/** Where a clip goes, for the toast and the Send button: "all your devices", a device's name, or "2 devices". */
export function describeSendTarget(chosenDeviceNames: string[]): string {
	if (chosenDeviceNames.length === 0) return 'all your devices';
	if (chosenDeviceNames.length === 1) return chosenDeviceNames[0] ?? 'your device';
	return `${chosenDeviceNames.length} devices`;
}
