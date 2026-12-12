import { cookies } from 'next/headers';
import { tr, Lang, Vars } from './i18n';
export async function getLang(): Promise<Lang> { return (await cookies()).get('lang')?.value === 'en' ? 'en' : 'ru'; }
export async function getT() { const l = await getLang(); return (s: string, v?: Vars) => tr(l, s, v); }
