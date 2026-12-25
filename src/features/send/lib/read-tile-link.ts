import type { SendKind } from '../send-sheet-store';

/**
 * The tab a tile's link asks for, as SendSheetLink.kt builds it:
 * `mexboard://send?kind=files&tap=1798214400000`. Null for any other link.
 */
export function readTileLink(link: string): SendKind | null {
	const [address, query = ''] = link.split('?');
	if (!/(^|\/)send$/.test(address)) return null;
	const params = new URLSearchParams(query);
	const kind = params.get('kind');
	if (!params.has('tap')) return null;
	return kind === 'files' || kind === 'text' ? kind : null;
}
