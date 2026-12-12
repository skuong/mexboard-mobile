import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function useIsAppInForeground(): boolean {
	const [isInForeground, setIsInForeground] = useState(AppState.currentState === 'active');

	useEffect(() => {
		const subscription = AppState.addEventListener('change', (state) => {
			setIsInForeground(state === 'active');
		});
		return () => subscription.remove();
	}, []);

	return isInForeground;
}
