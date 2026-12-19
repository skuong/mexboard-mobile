import { ScrollView, Text } from 'react-native';

/** The speaker notes for the slide on screen; only the presenter sees them. */
export function RemoteNotes({ notes }: { notes: string }) {
	const hasNotes = notes.trim() !== '';
	return (
		<ScrollView
			className="max-h-48 rounded-2xl border border-border bg-surface"
			contentContainerClassName="p-4"
		>
			<Text
				className={hasNotes ? 'text-[16px] leading-6 text-foreground' : 'text-[15px] text-muted'}
			>
				{hasNotes ? notes : 'No notes for this slide.'}
			</Text>
		</ScrollView>
	);
}
