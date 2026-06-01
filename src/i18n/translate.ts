import en from './messages/en.json';
import ro from './messages/ro.json';
import tr from './messages/tr.json';
import fr from './messages/fr.json';
import it from './messages/it.json';
import es from './messages/es.json';
import de from './messages/de.json';
import pl from './messages/pl.json';
import ar from './messages/ar.json';
import nl from './messages/nl.json';
import fi from './messages/fi.json';
import sv from './messages/sv.json';

export type MessageKey = keyof typeof en;

const messages: Record<string, Record<string, string>> = {
  en,
  ro,
  tr,
  fr,
  it,
  es,
  de,
  pl,
  ar,
  nl,
  fi,
  sv,
};

export function translate(
  locale: string,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  const template = messages[locale]?.[key] ?? en[key] ?? String(key);
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars?.[name];
    return value === undefined ? match : String(value);
  });
}
