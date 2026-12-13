import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useKeyRequestPromptStore } from '../key-request-prompt-store';

/** Opens the approval sheet when a new device asks for the key while the app is open. */
export function useOpenNewKeyRequests() {
	const router = useRouter();
	const firstPromptId = useKeyRequestPromptStore((state) => state.prompts[0]?.id);
	const lastOpenedId = useRef<string | undefined>(undefined);

	useEffect(() => {
		if (!firstPromptId || firstPromptId === lastOpenedId.current) return;
		lastOpenedId.current = firstPromptId;
		router.push('/approve-device');
	}, [firstPromptId, router]);
}
