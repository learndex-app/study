import { db } from '../database';
import type { CardProgress } from '../../types';

export function progressKey(profileId: string, cardId: string): string {
  return `${profileId}:${cardId}`;
}

export const progressRepository = {
  get(profileId: string, cardId: string) {
    return db.cardProgress.get(progressKey(profileId, cardId));
  },
  getMany(profileId: string, cardIds: string[]) {
    return db.cardProgress.bulkGet(cardIds.map((id) => progressKey(profileId, id)));
  },
  allForProfile(profileId: string) {
    return db.cardProgress.where('profileId').equals(profileId).toArray();
  },
  put(record: CardProgress) {
    return db.cardProgress.put(record);
  },
  bulkPut(records: CardProgress[]) {
    return db.cardProgress.bulkPut(records);
  },
  clearForProfile(profileId: string) {
    return db.cardProgress.where('profileId').equals(profileId).delete();
  },
};
