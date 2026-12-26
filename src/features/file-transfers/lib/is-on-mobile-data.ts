import { getNetworkStateAsync, NetworkStateType } from 'expo-network';

export async function isOnMobileData(): Promise<boolean> {
	const network = await getNetworkStateAsync().catch(() => null);
	return network?.type === NetworkStateType.CELLULAR;
}
