'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useT, useLang } from './I18n';
const ITEMS = [['/', 'Dashboard'], ['/leads', 'Leads'], ['/pipeline', 'Pipeline'], ['/audit', 'Audit queue'], ['/duplicates', 'Duplicates'], ['/competitors', 'Competitors'], ['/settings', 'Settings']];
export default function Nav() {
  const p = usePathname(), t = useT(), lang = useLang(), r = useRouter();
  const set = (l: string) => { document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`; r.refresh(); };
  return (<>
    <nav aria-label="Main">{ITEMS.map(([h, l]) => <Link key={h} href={h} className={(h === '/' ? p === '/' : p.startsWith(h)) ? 'active' : ''}>{t(l)}</Link>)}</nav>
    <div className="lang" role="group" aria-label="Language"><button aria-pressed={lang === 'ru'} onClick={() => set('ru')}>RU</button><button aria-pressed={lang === 'en'} onClick={() => set('en')}>EN</button></div>
  </>);
}
