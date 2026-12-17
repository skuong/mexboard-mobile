/**
 * Adds a device to the chosen ones, or takes it out if it was chosen.
 * No chosen devices means the clip goes to all of them.
 */
export function toggleChosenDevice(chosenDeviceIds: string[], deviceId: string): string[] {
	return chosenDeviceIds.includes(deviceId)
		? chosenDeviceIds.filter((id) => id !== deviceId)
		: [...chosenDeviceIds, deviceId];
}
