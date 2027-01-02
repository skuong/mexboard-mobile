import { ApiError } from '@/lib/api-error';

export function describeDeletionError(error: Error | null): string | null {
	if (!error) return null;
	if (error instanceof ApiError) return error.message;
	return "Mexboard couldn't be reached. Check your connection and try again.";
}
