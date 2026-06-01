import { db } from '../database';
import type { StoredStudySession } from '../../types';

export const sessionsRepository = {
  get(id: string) {
    return db.studySessions.get(id);
  },
  active(profileId: string) {
    return db.studySessions
      .where('profileId')
      .equals(profileId)
      .filter((session) => !session.endedAt)
      .first();
  },
  put(session: StoredStudySession) {
    return db.studySessions.put(session);
  },
  clearForProfile(profileId: string) {
    return db.studySessions.where('profileId').equals(profileId).delete();
  },
};
