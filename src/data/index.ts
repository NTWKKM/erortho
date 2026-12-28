import type { FractureId, FractureTopic } from '../types/fracture';
import { ADULT_UPPER_TOPICS } from './adultUpper';
import { ADULT_LOWER_TOPICS } from './adultLower';
import { PEDIATRIC_TOPICS } from './pediatric';

export const FRACTURE_TOPICS: FractureTopic[] = [
  ...ADULT_UPPER_TOPICS,
  ...ADULT_LOWER_TOPICS,
  ...PEDIATRIC_TOPICS,
];

export function getFractureById(id: FractureId): FractureTopic | undefined {
  return FRACTURE_TOPICS.find((topic) => topic.id === id);
}
