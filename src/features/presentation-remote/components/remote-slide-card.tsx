import { Image, Text, View } from 'react-native';
import type { PresentationState } from '../lib/remote-messages';

/** "Slide 1 of 4 · click 2 of 4", leaving out the clicks on a slide without any. */
function describePosition(state: PresentationState): string {
	const slide = `Slide ${state.slideIndex + 1} of ${state.slideCount}`;
	return state.clickCount > 0
		? `${slide} · click ${state.clickIndex} of ${state.clickCount}`
		: slide;
}

/** The slide as the room sees it now, where the deck is, and what comes next. */
export function RemoteSlideCard({ state }: { state: PresentationState }) {
	return (
		<View className="overflow-hidden rounded-2xl border border-border bg-background">
			<View className="aspect-video items-center justify-center bg-background">
				{state.slideImage ? (
					<Image
						source={{ uri: state.slideImage }}
						resizeMode="contain"
						accessibilityLabel={`Slide ${state.slideIndex + 1}`}
						style={{ width: '100%', height: '100%' }}
					/>
				) : (
					<Text className="text-[14px] text-muted">No picture of this slide</Text>
				)}
			</View>
			<View className="flex-row items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3">
				<Text className="text-[14px] font-medium text-foreground">{describePosition(state)}</Text>
				<Text numberOfLines={1} className="flex-shrink text-[13px] text-muted">
					{state.nextLabel ? `Next: ${state.nextLabel}` : 'Last click'}
				</Text>
			</View>
		</View>
	);
}
