'use client';
import { createContext, useContext } from 'react';
import { tr, Lang, Vars } from '../lib/i18n';
const C = createContext<Lang>('ru');
export const LangProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => <C.Provider value={lang}>{children}</C.Provider>;
export const useLang = () => useContext(C);
export const useT = () => { const l = useContext(C); return (s: string, v?: Vars) => tr(l, s, v); };
