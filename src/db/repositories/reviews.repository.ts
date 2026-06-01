import { db } from '../database';
import type { ReviewLogRecord } from '../../types';

export const reviewsRepository = {
  add(log: ReviewLogRecord) {
    return db.reviewLogs.add(log);
  },
  forCard(profileId: string, cardId: string) {
    return db.reviewLogs
      .where({ profileId, cardId })
      .sortBy('reviewedAt');
  },
  forLanguage(profileId: string, language: string, limit = 100) {
    return db.reviewLogs
      .where('[profileId+language]')
      .equals([profileId, language])
      .reverse()
      .sortBy('reviewedAt')
      .then((logs) => logs.slice(0, limit));
  },
  recent(profileId: string, limit = 100) {
    return db.reviewLogs
      .where('profileId')
      .equals(profileId)
      .reverse()
      .sortBy('reviewedAt')
      .then((logs) => logs.slice(0, limit));
  },
  clearForProfile(profileId: string) {
    return db.reviewLogs.where('profileId').equals(profileId).delete();
  },
};
