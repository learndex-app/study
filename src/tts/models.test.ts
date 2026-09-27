import { describe, expect, it } from 'vitest';
import { VOICE_MODELS, voiceFor, voicePath, voicesFor } from './models';

describe('static voice catalog', () => {
  it('defines one or two hardcoded voices for every language', () => {
    expect(Object.keys(VOICE_MODELS).sort()).toEqual(
      ['de', 'en', 'es', 'fi', 'fr', 'it', 'nl', 'pl', 'ro', 'sv', 'tr'].sort(),
    );
    for (const options of Object.values(VOICE_MODELS)) {
      const count = Object.keys(options).length;
      expect(count).toBeGreaterThanOrEqual(1);
      expect(count).toBeLessThanOrEqual(2);
      for (const url of Object.values(options)) expect(url).toMatch(/^https:\/\//);
    }
  });

  it('maps voice names to options and respects the saved selection', () => {
    expect(voicesFor('fr').map((voice) => voice.label)).toEqual(['Siwis', 'Tom']);
    expect(voiceFor('fr', { fr: 'Tom' })?.voiceId).toBe('fr_FR-tom-medium');
    expect(voiceFor('fr')?.label).toBe('Siwis');
    expect(voiceFor('xx')).toBeNull();
  });

  it('builds download URLs from the bare filename, not PATH_MAP paths', () => {
    for (const [lang, options] of Object.entries(VOICE_MODELS)) {
      for (const [name, url] of Object.entries(options)) {
        const option = voicesFor(lang).find((voice) => voice.label === name)!;
        const fileName = option.modelPath.split('/').pop();
        expect(`${option.repoUrl}/${fileName}`).toBe(url);
      }
    }
  });

  it('registers custom model paths with the runtime', () => {
    const liana = voicesFor('ro').find((voice) => voice.label === 'Liana')!;
    expect(voicePath(liana.voiceId, liana.modelPath)).toContain('ro_RO-liana-medium.onnx');
  });
});
