import clsx from 'clsx';
import { Text, View } from 'react-native';

const CHIPS = [
	{ text: 'git commit -m "feat: sync"', position: 'left-0 top-2 -rotate-3', isMono: true },
	{ text: 'Standup moved to 9:45', position: 'right-0 top-14 rotate-3', isMono: false },
	{ text: '#0A0A0A', position: 'left-6 top-28', isMono: true },
	{ text: 'oklch(0.97 0 0)', position: 'right-3 top-40 -rotate-2', isMono: true },
] as const;

/** Decorative clips scattered behind the sign-in headline, like the website's hero. */
export function FloatingClipChips() {
	return (
		<View
			className="h-56"
			accessibilityElementsHidden
			importantForAccessibility="no-hide-descendants"
		>
			{CHIPS.map((chip) => (
				<View
					key={chip.text}
					className={clsx(
						'absolute rounded-[10px] border border-border-strong bg-surface px-3 py-2',
						chip.position,
					)}
				>
					<Text className={clsx('text-[13px] text-foreground', chip.isMono && 'font-mono')}>
						{chip.text}
					</Text>
				</View>
			))}
		</View>
	);
}
