import type { ClipKind } from '@/features/clipboard/clip';

const LINK_PATTERN = /^(https?:\/\/|www\.)\S+$/i;
const COLOR_PATTERN =
	/^(#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgb|rgba|hsl|hsla|oklch|oklab)\([^)]*\))$/i;
const SHELL_COMMAND_PATTERN =
	/^(\$ |sudo |git |npm |pnpm |npx |yarn |bun |docker |kubectl |cd |ls |ssh |curl |cargo |brew )/;
const CODE_SYMBOLS_PATTERN = /[{};]|=>|<\/?[a-z]+>/i;

/** Best-effort guess at what a clip is, used only to pick an icon and font. */
export function detectClipKind(content: string): ClipKind {
	const trimmed = content.trim();

	if (LINK_PATTERN.test(trimmed)) return 'link';
	if (COLOR_PATTERN.test(trimmed)) return 'color';
	if (SHELL_COMMAND_PATTERN.test(trimmed)) return 'code';

	const isMultiline = trimmed.includes('\n');
	if (isMultiline && CODE_SYMBOLS_PATTERN.test(trimmed)) return 'code';

	return 'text';
}
