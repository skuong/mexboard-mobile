import clsx from 'clsx';
import { Link, type LucideIcon, Terminal, Type } from 'lucide-react-native';
import { View } from 'react-native';
import type { Clip, ClipKind } from '@/features/clipboard/clip';
import { useThemeColors } from '@/theme/use-theme-colors';

const KIND_ICONS: Record<Exclude<ClipKind, 'color'>, LucideIcon> = {
	text: Type,
	link: Link,
	code: Terminal,
};

type ClipKindIconProps = {
	clip: Clip;
	size?: 'small' | 'regular';
};

/** A small tile with an icon for the clip's kind. Color clips show the color itself. */
export function ClipKindIcon({ clip, size = 'regular' }: ClipKindIconProps) {
	const colors = useThemeColors();
	const isSmall = size === 'small';
	const KindIcon = clip.kind === 'color' ? null : KIND_ICONS[clip.kind];

	return (
		<View
			className={clsx(
				'items-center justify-center border border-border bg-surface-strong',
				isSmall ? 'size-6.5 rounded-md' : 'size-8 rounded-[9px]',
			)}
		>
			{KindIcon ? (
				<KindIcon size={isSmall ? 14 : 16} strokeWidth={1.8} color={colors.muted} />
			) : (
				<View
					style={{ backgroundColor: clip.content.trim() }}
					className="size-3.5 rounded border border-border-strong"
				/>
			)}
		</View>
	);
}
