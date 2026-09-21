import de from './locales/de.json';
import en from './locales/en.json';
import fr from './locales/fr.json';
import uk from './locales/uk.json';
import ru from './locales/ru.json';
import zh from './locales/zh.json';
import es from './locales/es.json';
import it from './locales/it.json';

export type Language = 'de' | 'en' | 'fr' | 'uk' | 'ru' | 'zh' | 'es' | 'it';
export const dictionaries: Record<Language, Record<string, string>> = {
  de,
  en,
  fr,
  uk,
  ru,
  zh,
  es,
  it,
};
export const languages: { code: Language; name: string }[] = [
  { code: 'de', name: 'Deutsch' },
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'uk', name: 'Українська' },
  { code: 'ru', name: 'Русский' },
  { code: 'zh', name: '简体中文' },
  { code: 'es', name: 'Español' },
  { code: 'it', name: 'Italiano' },
];
export type Parameters = Record<string, string | number>;
let runtimeLanguage: Language = 'de';
export function setRuntimeLanguage(language: Language) {
  runtimeLanguage = language;
}
export function translate(
  language: Language,
  key: string,
  parameters: Parameters = {}
) {
  const own = (messages: Record<string, string>) =>
    Object.prototype.hasOwnProperty.call(messages, key)
      ? messages[key]
      : undefined;
  const message = own(dictionaries[language]) ?? own(dictionaries.en) ?? key;
  // Replace placeholders once: user values (including braces) remain untouched.
  return message.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(parameters, name)
      ? String(parameters[name])
      : match
  );
}
export const tr = (key: string, parameters?: Parameters) =>
  translate(runtimeLanguage, key, parameters);
export const locale = () =>
  ({
    de: 'de-DE',
    en: 'en-US',
    fr: 'fr-FR',
    uk: 'uk-UA',
    ru: 'ru-RU',
    zh: 'zh-CN',
    es: 'es-ES',
    it: 'it-IT',
  })[runtimeLanguage];
