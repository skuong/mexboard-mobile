import { Text, View } from 'react-native';

export function PairingCode({ code }: { code: string }) {
	const digits = code.split('');
	return (
		<View
			accessible
			accessibilityLabel={`Code ${digits.join(' ')}`}
			className="flex-row justify-center gap-1.5"
		>
			{digits.map((digit, index) => (
				<View
					// biome-ignore lint/suspicious/noArrayIndexKey: digits repeat and never reorder
					key={index}
					className={`h-14 w-11 items-center justify-center rounded-xl border border-border-strong bg-surface ${index === 3 ? 'ml-2' : ''}`}
				>
					<Text className="font-mono text-[28px] font-medium text-foreground">{digit}</Text>
				</View>
			))}
		</View>
	);
}
