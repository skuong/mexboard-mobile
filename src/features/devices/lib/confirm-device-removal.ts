import { Alert, type AlertButton } from 'react-native';

const WHAT_REMOVING_DOES =
	"It's signed out and gets no more clips, files or notifications. Clips and files already on it stay there, and Mexboard can't delete them.";

const WHAT_A_NEW_KEY_DOES =
	'If the device is lost, make a new encryption key too, because your key may still be on it. Your other devices will need your approval again, and clips and files on their way to them are deleted.';

type DeviceRemovalQuestion = {
	deviceName: string;
	/** False when the device can't have the account's current key. */
	offersNewKey: boolean;
	onRemove: (choice: { makesNewKey: boolean }) => void;
};

/** Says what removing a device does and can't do, and asks how to go on. */
export function confirmDeviceRemoval({
	deviceName,
	offersNewKey,
	onRemove,
}: DeviceRemovalQuestion) {
	const cancel: AlertButton = { text: 'Cancel', style: 'cancel' };
	const remove: AlertButton = {
		text: offersNewKey ? 'Only remove' : 'Remove',
		style: 'destructive',
		onPress: () => onRemove({ makesNewKey: false }),
	};
	const removeAndMakeKey: AlertButton = {
		text: 'Remove, new key',
		style: 'destructive',
		onPress: () => onRemove({ makesNewKey: true }),
	};

	Alert.alert(
		`Remove ${deviceName}?`,
		offersNewKey ? `${WHAT_REMOVING_DOES}\n\n${WHAT_A_NEW_KEY_DOES}` : WHAT_REMOVING_DOES,
		offersNewKey ? [cancel, remove, removeAndMakeKey] : [cancel, remove],
	);
}
