import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { App } from '../App';
import { AppProvider } from '../providers';
import { learnPath, sitePath } from './routing';

function renderSite() {
  window.history.pushState({}, '', '/');
  return render(
    <AppProvider>
      <App />
    </AppProvider>,
  );
}

describe('public site', () => {
  it('renders the home page and switches language', async () => {
    renderSite();
    expect(await screen.findByText('Learn a language one real sentence at a time.')).toBeTruthy();

    const trigger = screen.getByLabelText('Site language');
    fireEvent.keyDown(trigger, { key: 'Enter' });
    fireEvent.click(await screen.findByRole('menuitem', { name: /Türkçe/ }));
    expect(await screen.findByText('Bir dili tek seferde gerçek bir cümleyle öğrenin.')).toBeTruthy();
    expect(
      await within(screen.getByRole('navigation', { name: 'Site' })).findByRole('link', {
        name: 'Ana sayfa',
      }),
    ).toBeTruthy();
  });

  it('follows the route language when switching on a Learn page', async () => {
    window.history.pushState({}, '', learnPath('tr', 'de'));
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );
    const trigger = await screen.findByLabelText('Site language');
    fireEvent.keyDown(trigger, { key: 'Enter' });
    fireEvent.click(await screen.findByRole('menuitem', { name: /Suomi/ }));
    expect((await screen.findAllByText('Opi saksa ilmaiseksi')).length).toBeGreaterThan(0);
    expect(window.location.pathname).toBe('/fi/opi-saksa-ilmaiseksi');
  });

  it('switches the homepage showcase by language code', async () => {
    renderSite();
    fireEvent.click(await screen.findByRole('button', { name: 'Spanish' }));
    expect(await screen.findByText('Espero que llegues a tiempo mañana.')).toBeTruthy();
    fireEvent.click(screen.getByText('Espero'));
    expect((await screen.findAllByText(/Lemma:/)).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'German' }));
    expect(await screen.findByText('Ich weiß, dass er heute nicht kommen kann.')).toBeTruthy();
  });

  it('renders a visible FAQ and applies SEO metadata', async () => {
    renderSite();
    expect(
      await screen.findByRole('heading', { name: 'Frequently asked questions', level: 2 }),
    ).toBeTruthy();
    expect(document.title).toBe('LearnDex — Learn languages sentence by sentence');
    expect(document.head.querySelector('script[data-seo="true"]')?.textContent).toContain(
      'FAQPage',
    );
  });

  it('toggles the theme like the study app', async () => {
    renderSite();
    fireEvent.click(await screen.findByRole('button', { name: 'Toggle color theme' }));
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });

  it('renders a Main x Target language page', async () => {
    window.history.pushState({}, '', learnPath('tr', 'ro'));
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );
    expect(await screen.findByText('Ücretsiz Rumence öğrenin')).toBeTruthy();
  });

  it('renders localized terms and privacy pages', async () => {
    window.history.pushState({}, '', sitePath('en', 'terms'));
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Terms of Use', level: 1 }),
    ).toBeTruthy();
    expect(screen.getByText(/does not issue certificates/)).toBeTruthy();
    expect(screen.getByText(/free tool built entirely by volunteers/)).toBeTruthy();
    expect(
      screen.getByText(/Creative Commons Attribution-NonCommercial 4.0/),
    ).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'https://learndex.app' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /CC BY-NC 4.0/ })).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'https://github.com/OHF-Voice/piper1-gpl' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'https://huggingface.co/privacy' }),
    ).toBeTruthy();
    expect(screen.getByText(/take no responsibility/)).toBeTruthy();
    expect(screen.queryByText(/GitHub repository/)).toBeNull();
  });

  it('explains on the pricing page why the tool is free', async () => {
    window.history.pushState({}, '', sitePath('en', 'pricing'));
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Why is LearnDex free?', level: 2 }),
    ).toBeTruthy();
    expect(screen.getByText(/does not guarantee fluency or issue a certificate/)).toBeTruthy();
  });

  it('describes opt-in analytics on the privacy page', async () => {
    window.history.pushState({}, '', sitePath('en', 'privacy'));
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Privacy Policy', level: 1 }),
    ).toBeTruthy();
    expect(screen.getByText(/performance analytics is enabled/)).toBeTruthy();
    expect(screen.getByText(/rejecting it means no analytics cookies are set/)).toBeTruthy();
  });

  it('shows a 3-column blog index without FAQ', async () => {
    window.history.pushState({}, '', sitePath('en', 'blog'));
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Notes from LearnDex', level: 1 }),
    ).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Frequently asked questions' })).toBeNull();
    expect(document.querySelector('.lg\\:grid-cols-3')).toBeTruthy();
  });

  it('uses hreflang links for blog translations', async () => {
    window.history.pushState({}, '', '/en/blog/why-sentences-first');
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );
    const links = await screen.findAllByRole('link', { name: /TR ·/ });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0].getAttribute('hreflang')).toBe('tr');
  });

  it('navigates to features and pricing', async () => {
    renderSite();
    fireEvent.click(await screen.findByRole('link', { name: 'Features' }));
    expect(await screen.findByText('Everything you need to read real sentences')).toBeTruthy();
  });
});
