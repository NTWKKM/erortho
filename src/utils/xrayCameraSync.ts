export type XrayCameraPreset = 'orbit' | 'ap' | 'lateral' | 'oblique';

/**
 * Maps a clinical radiograph projection label (e.g., "AP", "Lateral", "Mortise",
 * "Internal Oblique", "Scapular Y") to the matching 3D anatomy CameraPreset so
 * side-by-side Compare mode aligns the 3D fracture orientation with the X-ray film.
 */
export function mapXrayViewToCameraPreset(view?: string): XrayCameraPreset {
  if (!view) return 'orbit';
  const normalized = view.trim().toLowerCase();
  if (!normalized) return 'orbit';

  // Combined AP/PA & Lateral composite films default to the primary AP projection
  if (
    (normalized.includes('ap') || normalized.includes('pa')) &&
    normalized.includes('lat')
  ) {
    return 'ap';
  }

  if (
    normalized.includes('lateral') ||
    normalized.includes('lat ') ||
    normalized === 'lat' ||
    normalized.includes('scapular y') ||
    normalized.includes('cross-table') ||
    normalized.includes('sagittal')
  ) {
    return 'lateral';
  }

  if (
    normalized.includes('oblique') ||
    normalized.includes('mortise') ||
    normalized.includes('judet') ||
    normalized.includes('inlet') ||
    normalized.includes('outlet') ||
    normalized.includes('axial') ||
    normalized.includes('broden') ||
    normalized.includes('scaphoid') ||
    normalized.includes('3d')
  ) {
    return 'oblique';
  }

  if (
    normalized.includes('ap') ||
    normalized.includes('pa') ||
    normalized.includes('pelvis') ||
    normalized.includes('grashey') ||
    normalized.includes('coronal')
  ) {
    return 'ap';
  }

  return 'orbit';
}
