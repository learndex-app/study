import { describe, expect, it } from 'vitest';
import { makeProfile } from '../../test/factories';
import { db } from '../database';
import type { StoredSettings, StoredStudySession } from '../../types';
import {
  profileRepository,
  progressRepository,
  sessionsRepository,
  settingsRepository,
} from './index';
import { makeProgress } from '../../test/factories';

const settings: StoredSettings = {
  profileId: 'profile_test',
  theme: 'dark',
  audioAutoplay: false,
  showLiteralTranslation: true,
  showGrammarAnalysis: true,
  showSentenceDiagram: true,
  speechProvider: 'browser' as const,
  speechSpeed: 'normal' as const,
  selectedVoices: {},
  selectedDeckIds: [],
};

const session: StoredStudySession = {
  id: 'profile_test:session-1',
  profileId: 'profile_test',
  language: 'ro',
  startedAt: new Date('2026-11-25T19:00:00.000Z'),
  cardIds: ['c1', 'c2'],
  completedIds: ['c1'],
};

describe('IndexedDB repositories', () => {
  it('stores and retrieves profiles and settings', async () => {
    const profile = makeProfile();
    expect(await profileRepository.ensure(profile)).toEqual(profile);
    expect(await profileRepository.get(profile.id)).toEqual(profile);
    expect(await settingsRepository.ensure(settings)).toEqual(settings);
    expect((await settingsRepository.get(profile.id))?.theme).toBe('dark');
  });

  it('fills defaults for settings saved before the speech fields existed', async () => {
    const legacy = {
      profileId: 'legacy_profile',
      theme: 'light',
      audioAutoplay: false,
      showLiteralTranslation: true,
      showGrammarAnalysis: true,
      showSentenceDiagram: true,
    };
    await db.settings.put(legacy as never);

    const normalized = await settingsRepository.ensure({
      ...settings,
      profileId: 'legacy_profile',
    });
    expect(normalized.speechProvider).toBe('piper');
    expect(normalized.speechSpeed).toBe('normal');
    expect(normalized.selectedVoices).toEqual({});
    expect((await settingsRepository.get('legacy_profile'))?.selectedVoices).toEqual({});
  });

  it('stores progress using profile-scoped keys', async () => {
    const record = makeProgress('c1');
    await progressRepository.put(record);
    expect(await progressRepository.get('profile_test', 'c1')).toBeTruthy();
    expect(await progressRepository.get('other', 'c1')).toBeUndefined();
    expect(await progressRepository.allForProfile('profile_test')).toHaveLength(1);
  });

  it('finds the active session and ends it', async () => {
    await sessionsRepository.put(session);
    expect(await sessionsRepository.active('profile_test')).toBeTruthy();
    await sessionsRepository.put({ ...session, endedAt: new Date() });
    expect(await sessionsRepository.active('profile_test')).toBeUndefined();
  });
});
