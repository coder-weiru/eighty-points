/** The player's language, picked in settings and saved per phone. Chinese until they pick. */
import { useCallback, useSyncExternalStore } from 'react';
import { getItem, setItem } from './storage';
import { isLang, translate, type Lang } from './i18n';

export * from './i18n';

const KEY = 'lang';
let lang: Lang = 'zh';
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

void getItem(KEY)
  .then((v) => {
    if (isLang(v)) {
      lang = v;
      listeners.forEach((l) => l());
    }
  })
  .catch(() => {});

export function setLang(next: Lang): void {
  lang = next;
  listeners.forEach((l) => l());
  void setItem(KEY, next).catch(() => {});
}

export const getLang = (): Lang => lang;
export const useLang = (): Lang => useSyncExternalStore(subscribe, getLang, getLang);

/** `t(englishLine)` gives the line in the player's language. */
export function useT(): (text: string) => string {
  const l = useLang();
  return useCallback((text: string) => translate(l, text), [l]);
}

/**
 * The line in the player's language, for code outside a hook. Screens call `useLang()` so they redraw when
 * the language changes.
 */
export const tr = (text: string): string => translate(lang, text);
