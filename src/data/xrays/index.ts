import type { XrayImage } from '../../types/fracture';
import { ADULT_LOWER_XRAYS } from './adultLowerXrays';
import { ADULT_UPPER_XRAYS } from './adultUpperXrays';
import { PEDIATRIC_XRAYS } from './pediatricXrays';

export const SUBTYPE_XRAYS: Record<string, XrayImage[]> = {
  ...ADULT_UPPER_XRAYS,
  ...ADULT_LOWER_XRAYS,
  ...PEDIATRIC_XRAYS,
};

export function getSubtypeXrays(subtypeId: string): XrayImage[] {
  return SUBTYPE_XRAYS[subtypeId] ?? [];
}
