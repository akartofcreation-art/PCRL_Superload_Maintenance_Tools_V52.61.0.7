/* Excel masters are never downloaded straight from the link: only through sign-in (/api/x download). */
export async function onRequest() { return new Response('Not found', { status: 404 }); }
