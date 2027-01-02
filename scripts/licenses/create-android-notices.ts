import { readFileSync } from 'node:fs';
import { ANDROID_LIBRARIES } from './android-libraries.ts';
import { groupByNotice } from './group-by-notice.ts';
import { joinWrappedLines } from './join-wrapped-lines.ts';

const readNoticeFile = (fileName: string) =>
	readFileSync(new URL(`./android-notice-files/${fileName}`, import.meta.url), 'utf-8');

export const createAndroidNotices = () =>
	groupByNotice(
		ANDROID_LIBRARIES.map(({ name, license, noticeFile }) => ({
			name,
			license,
			text: joinWrappedLines(readNoticeFile(noticeFile)),
		})),
	);
