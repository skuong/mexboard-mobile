/**
 * Who files go to: the chosen devices that can open files, or every device
 * that can when none are chosen.
 */
export function chooseFileRecipients<Device extends { id: string; canReceiveFiles: boolean }>(
	chosenDevices: Device[],
	otherDevices: Device[],
): Device[] {
	const candidates = chosenDevices.length > 0 ? chosenDevices : otherDevices;
	return candidates.filter((device) => device.canReceiveFiles);
}
