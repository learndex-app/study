import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import firstDeck from '../../data/cards/ro/a1/ro-basic-conversation-001.json';
import { db } from '../db/database';
import { profileRepository, settingsRepository } from '../db/repositories';
import { makeProfile } from '../test/factories';
import { App } from './App';
import { AppProvider } from './providers';

function renderApp() {
  window.history.pushState({}, '', '/study');
  return render(
    <AppProvider>
      <App />
    </AppProvider>,
  );
}

const settings = {
  profileId: 'profile_test',
  theme: 'system' as const,
  audioAutoplay: false,
  showLiteralTranslation: true,
  showGrammarAnalysis: true,
  showSentenceDiagram: true,
  speechProvider: 'browser' as const,
  speechSpeed: 'normal' as const,
  selectedVoices: {},
  selectedDeckIds: [],
};

describe('App smoke test', () => {
  beforeEach(async () => {
    await profileRepository.put(makeProfile());
    await settingsRepository.put(settings);
  });

  it('renders the dashboard with the selected language content', async () => {
    renderApp();
    expect(await screen.findByText('Basic Conversation')).toBeTruthy();
    expect(screen.getAllByText(/LearnDex/).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Dashboard' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /start session/i })).toBeTruthy();
  });

  it('reveals a card and advances after rating', async () => {
    renderApp();
    const card = firstDeck[0];

    fireEvent.click(await screen.findByRole('button', { name: /start session/i }));
    fireEvent.click(screen.getByRole('button', { name: /start session/i }));

    expect(await screen.findByText(/Card 1 of 10/)).toBeTruthy();
    expect(screen.getByText(card.tokens[0].text)).toBeTruthy();

    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(screen.getByText(card.sentence.translation.en)).toBeTruthy();

    fireEvent.keyDown(window, { key: '3' });
    expect(await screen.findByText(/Card 2 of 10/)).toBeTruthy();
  });
});

describe('first-run onboarding', () => {
  it('appears only when there is no saved profile', async () => {
    await db.profiles.clear();
    await db.settings.clear();
    renderApp();

    const selects = await screen.findAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'en' } });

    expect(await screen.findByText(/Welcome to LearnDex/)).toBeTruthy();
    expect(screen.getAllByLabelText('Main language').length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText('Target language').length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText('Helper language').length).toBeGreaterThan(0);

    fireEvent.change(screen.getAllByRole('combobox')[1], {
      target: { value: 'it' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.click(screen.getByRole('button', { name: /finish setup/i }));

    expect((await screen.findAllByText('Italiano')).length).toBeGreaterThan(0);
    expect((await profileRepository.getAll())[0].targetLanguage).toBe('it');
  });
});
