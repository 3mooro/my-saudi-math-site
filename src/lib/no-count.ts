// Exclude internal (assistant/owner testing) and bot traffic from counters.
const BOT_UA = /curl|wget|headless|bot|crawler|spider|python-requests|python-urllib|go-http-client|okhttp|axios|node-fetch|postman|insomnia|facebookexternalhit|semrush|ahrefs|mj12|dotbot|petalbot|lighthouse|pagespeed|pingdom|uptimerobot|monitor|preview/i;

export function isBotUA(ua: string | null | undefined): boolean {
  return !ua || BOT_UA.test(ua);
}

export function isNoCountRequest(request: Request): boolean {
  try {
    const url = new URL(request.url);
    if (url.searchParams.get('ksa_internal') === '1') return true;
  } catch {}
  const cookie = request.headers.get('cookie') || '';
  if (/(?:^|;\s*)ksa_no_count=1(?:;|$)/.test(cookie)) return true;
  return isBotUA(request.headers.get('user-agent'));
}
