/**
 * Adds a device to the chosen ones, or takes it out if it was chosen.
 * No chosen devices means the clip goes to all of them.
 */
export function toggleChosenDevice<Device extends { id: string }>(
	chosenDevices: Device[],
	device: Device,
): Device[] {
	const isChosen = chosenDevices.some((chosen) => chosen.id === device.id);
	return isChosen
		? chosenDevices.filter((chosen) => chosen.id !== device.id)
		: [...chosenDevices, device];
}
