import * as Device from 'expo-device';

type PhoneModel = { brand: string | null; modelName: string | null };

/**
 * The name other devices see when this phone asks for the sync key, such as
 * "Vivo Y03" or "iPhone 15". It's the brand and model, not the phone's own
 * name, which is often just the owner's name.
 */
export function getPhoneModelName(phone: PhoneModel = Device): string {
	const brand = phone.brand?.trim();
	const modelName = phone.modelName?.trim();
	if (!modelName) return brand ? `${capitalize(brand)} phone` : 'Phone';
	// iPhones and iPads are named by their model alone, such as "iPhone 15".
	if (!brand || brand.toLowerCase() === 'apple') return modelName;
	const namesBrand = modelName.toLowerCase().startsWith(brand.toLowerCase());
	const model = namesBrand ? modelName.slice(brand.length).trim() : modelName;
	return `${capitalize(brand)} ${model}`;
}

function capitalize(text: string): string {
	return text.charAt(0).toUpperCase() + text.slice(1);
}
