import { Text } from 'react-native';

export function SectionLabel({ children }: { children: string }) {
	return (
		<Text className="mx-0.5 mb-2.5 mt-5 text-xs font-semibold uppercase tracking-wider text-muted">
			{children}
		</Text>
	);
}
