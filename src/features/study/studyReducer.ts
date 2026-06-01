import type { StoredStudySession } from '../../types';

export type StudyStatus = 'idle' | 'active' | 'complete';

export interface StudyState {
  status: StudyStatus;
  cardIds: string[];
  completedIds: string[];
  index: number;
  revealed: boolean;
  startedAt: Date | null;
  reviewsDone: number;
  newDone: number;
}

export type StudyAction =
  | { type: 'start'; cardIds: string[]; now: Date }
  | { type: 'restore'; session: StoredStudySession }
  | { type: 'reveal' }
  | { type: 'rate'; cardId: string; wasNew: boolean }
  | { type: 'reset' };

export const IDLE_STUDY_STATE: StudyState = {
  status: 'idle',
  cardIds: [],
  completedIds: [],
  index: 0,
  revealed: false,
  startedAt: null,
  reviewsDone: 0,
  newDone: 0,
};

export function studyReducer(state: StudyState, action: StudyAction): StudyState {
  switch (action.type) {
    case 'start':
      return {
        status: action.cardIds.length > 0 ? 'active' : 'complete',
        cardIds: action.cardIds,
        completedIds: [],
        index: 0,
        revealed: false,
        startedAt: action.now,
        reviewsDone: 0,
        newDone: 0,
      };
    case 'restore': {
      const completedIds = action.session.completedIds.filter((id) =>
        action.session.cardIds.includes(id),
      );
      return {
        status: 'active',
        cardIds: action.session.cardIds,
        completedIds,
        index: completedIds.length,
        revealed: false,
        startedAt: action.session.startedAt,
        reviewsDone: action.session.summary?.reviews ?? 0,
        newDone: action.session.summary?.newCards ?? 0,
      };
    }
    case 'reveal':
      if (state.status !== 'active') return state;
      return { ...state, revealed: true };
    case 'rate': {
      if (state.status !== 'active' || !state.revealed) return state;
      const completedIds = [...state.completedIds, action.cardId];
      const nextIndex = completedIds.length;
      return {
        ...state,
        completedIds,
        index: nextIndex,
        revealed: false,
        status: nextIndex >= state.cardIds.length ? 'complete' : 'active',
        reviewsDone: state.reviewsDone + (action.wasNew ? 0 : 1),
        newDone: state.newDone + (action.wasNew ? 1 : 0),
      };
    }
    case 'reset':
      return IDLE_STUDY_STATE;
    default:
      return state;
  }
}

export function currentCardId(state: StudyState): string | null {
  return state.status === 'active' ? (state.cardIds[state.index] ?? null) : null;
}
