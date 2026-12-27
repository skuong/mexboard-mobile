import clsx from 'clsx';
import { Text } from 'react-native';
import type { Clip } from '@/features/clipboard/clip';

type ClipContentTextProps = {
	clip: Clip;
	numberOfLines?: number;
	className?: string;
};

export function ClipContentText({ clip, numberOfLines, className }: ClipContentTextProps) {
	const isProse = clip.kind === 'text';

	return (
		<Text
			numberOfLines={numberOfLines}
			className={clsx(
				'text-foreground',
				isProse ? 'text-[15px] leading-[22px]' : 'font-mono text-sm leading-[21px]',
				className,
			)}
		>
			{clip.content}
		</Text>
	);
}
