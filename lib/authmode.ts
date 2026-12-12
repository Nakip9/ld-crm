/** Login is disabled when CRM_AUTH=off, and by default on Vercel (set CRM_AUTH=on there to require login). */
export const authOff = () => process.env.CRM_AUTH === 'off' || (!!process.env.VERCEL && process.env.CRM_AUTH !== 'on');
/** Vercel's filesystem is read-only: the bundled DB is copied to /tmp, so edits there are temporary. */
export const demoMode = () => !!process.env.VERCEL && !process.env.CRM_DB;
