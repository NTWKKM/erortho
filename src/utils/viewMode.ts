import type { AppViewMode } from '../types/fracture';

export const MOBILE_QUICK_BREAKPOINT = 768;
export const MODE_STORAGE_KEY = 'erortho-mode';

function parseMode(raw: string | null | undefined): AppViewMode | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'quick' || normalized === 'atlas') {
    return normalized;
  }
  return null;
}

/**
 * Resolves the initial progressive-disclosure view mode:
 * 1. Explicit URL query override (?mode=quick | ?mode=atlas)
 * 2. Saved user preference in localStorage (UI pref only, zero PHI)
 * 3. Viewport default: ER Quick on mobile (<768px), Full Atlas on tablet/desktop
 */
export function resolveInitialAppMode(
  viewportWidth: number,
  queryMode: string | null,
  savedMode: string | null,
): AppViewMode {
  const fromQuery = parseMode(queryMode);
  if (fromQuery) return fromQuery;

  const fromSaved = parseMode(savedMode);
  if (fromSaved) return fromSaved;

  return viewportWidth < MOBILE_QUICK_BREAKPOINT ? 'quick' : 'atlas';
}
