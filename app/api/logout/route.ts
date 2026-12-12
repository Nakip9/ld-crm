export function POST() { return new Response(null, { status: 303, headers: { Location: '/login', 'Set-Cookie': 'session=; Path=/; Max-Age=0; HttpOnly' } }); }
