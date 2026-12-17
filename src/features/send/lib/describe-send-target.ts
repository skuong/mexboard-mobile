/** Where a clip went, for the toast: "your devices", a device's name, or "2 devices". */
export function describeSendTarget(chosenDeviceNames: string[]): string {
	const [onlyName] = chosenDeviceNames;
	if (chosenDeviceNames.length === 0) return 'your devices';
	if (chosenDeviceNames.length === 1 && onlyName) return onlyName;
	return `${chosenDeviceNames.length} devices`;
}
