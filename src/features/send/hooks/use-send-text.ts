import { router } from 'expo-router';
import { useState } from 'react';
import { useSessionToken } from '@/features/sync-encryption/hooks/use-session-token';
import type { SendFailure } from '../components/send-button';
import { describeSendProblem } from '../lib/describe-send-problem';
import { sendAndSaveClip } from '../send-and-save-clip';
import { useSendSheetStore } from '../send-sheet-store';

/** Sends the Text tab's text to the chosen devices, then closes the sheet. */
export function useSendText() {
	const sessionToken = useSessionToken();
	const [isSending, setIsSending] = useState(false);
	const [failure, setFailure] = useState<SendFailure | null>(null);

	const send = async () => {
		if (!sessionToken) return;
		const { text, chosenDevices } = useSendSheetStore.getState();
		setIsSending(true);
		const outcome = await sendAndSaveClip(text, chosenDevices, sessionToken);
		setIsSending(false);
		if (outcome === 'sent') {
			router.back();
			return;
		}
		setFailure({ isOffline: outcome === 'offline', message: describeSendProblem(outcome) });
	};

	return { send, isSending, failure, canSend: !!sessionToken };
}
