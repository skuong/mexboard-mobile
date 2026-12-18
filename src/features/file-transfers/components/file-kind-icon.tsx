import {
	File,
	FileArchive,
	FileAudio,
	FileImage,
	FileText,
	FileVideo,
	type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

function iconFor(mimeType: string): LucideIcon {
	if (mimeType.startsWith('image/')) return FileImage;
	if (mimeType.startsWith('video/')) return FileVideo;
	if (mimeType.startsWith('audio/')) return FileAudio;
	if (mimeType.startsWith('text/') || mimeType === 'application/pdf') return FileText;
	if (/zip|tar|gzip|compressed|7z|rar/.test(mimeType)) return FileArchive;
	return File;
}

/** A tile with an icon for the kind of file: picture, video, document, archive. */
export function FileKindIcon({ mimeType }: { mimeType: string }) {
	const colors = useThemeColors();
	const KindIcon = iconFor(mimeType);
	return (
		<View className="size-9 items-center justify-center rounded-[10px] border border-border bg-surface-strong">
			<KindIcon size={17} strokeWidth={1.8} color={colors.muted} />
		</View>
	);
}
