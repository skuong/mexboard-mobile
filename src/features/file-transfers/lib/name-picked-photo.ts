/** Android's photo picker names a photo by its number in the library, such as "1000012345.jpg". */
const LIBRARY_NUMBER_NAME = /^\d+(\.\w+)?$/;

type PickedPhoto = {
	fileName?: string | null;
	uri: string;
	type?: string | null;
};

function extensionOf(path: string): string {
	return /\.\w+$/.exec(path)?.[0] ?? '';
}

/**
 * The name a picked photo or video is sent under: its own when it has one,
 * otherwise one that says more than a number, such as "Photo 2026-12-25 1.jpg".
 */
export function namePickedPhoto(photo: PickedPhoto, position: number, pickedOn: Date): string {
	const { fileName, uri, type } = photo;
	if (fileName && !LIBRARY_NUMBER_NAME.test(fileName)) return fileName;
	const month = String(pickedOn.getMonth() + 1).padStart(2, '0');
	const day = String(pickedOn.getDate()).padStart(2, '0');
	const kind = type === 'video' ? 'Video' : 'Photo';
	const extension = extensionOf(fileName ?? '') || extensionOf(uri);
	return `${kind} ${pickedOn.getFullYear()}-${month}-${day} ${position}${extension}`;
}
