import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { View } from 'react-native';
import { SectionLabel } from '@/components/section-label';

type SettingsGroupProps = {
	title?: string;
	children: ReactNode;
};

/** A bordered card of rows separated by hairlines, with an optional heading. */
export function SettingsGroup({ title, children }: SettingsGroupProps) {
	const rows = Children.toArray(children);

	return (
		<View>
			{title && <SectionLabel>{title}</SectionLabel>}
			<View className="mb-2.5 overflow-hidden rounded-2xl border border-border bg-surface">
				{rows.map((row, index) => (
					<Fragment key={isValidElement(row) ? row.key : index}>
						{index > 0 && <View className="h-px bg-border" />}
						{row}
					</Fragment>
				))}
			</View>
		</View>
	);
}
