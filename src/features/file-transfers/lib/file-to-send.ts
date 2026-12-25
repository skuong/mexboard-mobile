/** A file on this phone, ready to be sealed and sent. */
export type FileToSend = {
	/** A `file://` uri this app can read: shared and picked files are copied to the cache first. */
	uri: string;
	name: string;
	/** In bytes. */
	size: number;
	mimeType: string;
};
