import { Search, X } from 'lucide-react-native';
import { Pressable, TextInput, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type SearchFieldProps = {
	value: string;
	onChangeText: (text: string) => void;
	placeholder: string;
};

export function SearchField({ value, onChangeText, placeholder }: SearchFieldProps) {
	const colors = useThemeColors();

	return (
		<View className="h-11 flex-row items-center gap-2.5 rounded-xl border border-border px-3">
			<Search size={17} strokeWidth={1.8} color={colors.muted} />
			<TextInput
				value={value}
				onChangeText={onChangeText}
				placeholder={placeholder}
				placeholderTextColor={colors.muted}
				autoCapitalize="none"
				autoCorrect={false}
				returnKeyType="search"
				className="h-full flex-1 text-[15px] text-foreground outline-none"
			/>
			{value !== '' && (
				<Pressable onPress={() => onChangeText('')} accessibilityLabel="Clear search" hitSlop={8}>
					<X size={16} strokeWidth={2} color={colors.muted} />
				</Pressable>
			)}
		</View>
	);
}
