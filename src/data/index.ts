import type { FractureId, FractureTopic } from '../types/fracture';
import { ADULT_UPPER_TOPICS } from './adultUpper';
import { ADULT_LOWER_TOPICS } from './adultLower';
import { PEDIATRIC_TOPICS } from './pediatric';
import { TOPIC_QUICK_ACTIONS } from './quickActions';

export const FRACTURE_TOPICS: FractureTopic[] = [
  ...ADULT_UPPER_TOPICS,
  ...ADULT_LOWER_TOPICS,
  ...PEDIATRIC_TOPICS,
].map((topic) => ({
  ...topic,
  quickAction: TOPIC_QUICK_ACTIONS[topic.id],
}));

export function getFractureById(id: FractureId): FractureTopic | undefined {
  return FRACTURE_TOPICS.find((topic) => topic.id === id);
}
