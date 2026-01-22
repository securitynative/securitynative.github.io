export type AvatarKind = 'speaker' | 'organizer';

// Some tooling can incorrectly flag TS files as "not a module".
// Having at least one non-type export keeps module detection consistent.
export {};

const DEFAULT_PLACEHOLDER_BY_KIND: Record<AvatarKind, string> = {
	// Keeping a per-kind mapping makes it easy to add specialized placeholders later.
	speaker: '/uploads/placeholders/profile_picture_placeholder.png',
	organizer: '/uploads/placeholders/profile_picture_placeholder.png',
};

/**
 * Returns a safe avatar URL.
 *
 * Important: We can’t reliably check file existence at build-time (depending on adapter/assets),
 * so we always return a placeholder when the field is empty.
 */
export function avatarSrc(avatarPath: string | undefined | null, kind: AvatarKind): string {
	const trimmed = (avatarPath ?? '').toString().trim();
	if (trimmed) return trimmed;
	return DEFAULT_PLACEHOLDER_BY_KIND[kind];
}
