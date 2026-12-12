export default {
  serverExternalPackages: ['better-sqlite3'],
  outputFileTracingIncludes: { '/**': ['./data/crm.db'] },   // ship the seeded DB with the serverless functions
  async headers() { return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]; },
};
