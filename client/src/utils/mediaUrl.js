/**
 * Shared media URL utility — works in both dev (localhost) and production (VITE_SERVER_URL)
 * Use this everywhere instead of hardcoding http://localhost:5000
 */

const SERVER_ORIGIN = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

/**
 * Returns the full URL for a user avatar path.
 * If the path is already an absolute URL (starts with http), it is returned as-is.
 * @param {string|null|undefined} avatarPath
 * @returns {string|null}
 */
export function getAvatarUrl(avatarPath) {
  if (!avatarPath) return null;
  if (avatarPath.startsWith('http')) return avatarPath;
  return SERVER_ORIGIN + avatarPath;
}

/**
 * Returns the base server origin (no /api suffix).
 * Useful for building asset URLs.
 */
export { SERVER_ORIGIN };
