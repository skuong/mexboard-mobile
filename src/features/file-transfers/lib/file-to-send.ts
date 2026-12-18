/** A file on this phone, ready to be sealed and sent. */
export type FileToSend = {
	/** A `file://` uri this app can read: shared and picked files are copied to the cache first. */
	uri: string;
	name: string;
	/** In bytes. */
	size: number;
	mimeType: string;
};

/** Why a set of files can't be sent as it is, or null when it can. */
export type FilesProblem = 'too-many' | 'too-large' | null;
