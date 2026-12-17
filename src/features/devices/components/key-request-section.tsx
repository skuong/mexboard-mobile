import { SettingsGroup } from '@/features/settings/components/settings-group';
import { useKeyRequestPromptStore } from '@/features/sync-encryption/key-request-prompt-store';
import { KeyRequestRow } from './key-request-row';

/** New devices waiting for this phone to share the sync key. Hidden when there are none. */
export function KeyRequestSection() {
	const prompts = useKeyRequestPromptStore((state) => state.prompts);
	if (prompts.length === 0) return null;

	return (
		<SettingsGroup title="Asking for the key">
			{prompts.map((prompt) => (
				<KeyRequestRow key={prompt.id} prompt={prompt} />
			))}
		</SettingsGroup>
	);
}
