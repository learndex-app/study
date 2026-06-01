export type LanguageCode = string;

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  script: string;
  direction: 'ltr' | 'rtl';
  locale: string;
}

export type TranslationMap = Record<LanguageCode, string>;
