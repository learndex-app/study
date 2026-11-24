import { describe, expect, it } from 'vitest';
import posts from './blog-posts.json';

describe('blog manifest', () => {
  it('groups translations under a shared key with localized slugs', () => {
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(post.key).toBeTruthy();
      const langs = Object.keys(post.translations);
      expect(langs).toContain('en');
      const slugs = new Set<string>();
      for (const item of Object.values(post.translations)) {
        expect(item.slug).toBeTruthy();
        expect(item.title).toBeTruthy();
        expect(item.html.length).toBeGreaterThan(0);
        slugs.add(item.slug);
      }
      expect(slugs.size).toBe(langs.length);
    }
  });

  it('has a Turkish and French version of the first post', () => {
    const post = posts.find((item) => item.key === 'why-sentences-first');
    expect(post?.translations.tr?.slug).toBe('neden-once-cumle');
    expect(post?.translations.fr?.slug).toBe('pourquoi-phrases-dabord');
  });
});
