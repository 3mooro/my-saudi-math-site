import { defineMiddleware } from "astro:middleware";
import { WHATSAPP_NUMBER as DEFAULT_WHATSAPP } from './consts';
import { LEGACY_REDIRECTS } from './lib/seo-overrides';

const APEX_HOST = 'ksaacademy.online';
const WWW_HOST = 'www.ksaacademy.online';

export const onRequest = defineMiddleware(async (context, next) => {
  const url = context.url;
  const method = context.request.method;
  const isNavMethod = method === 'GET' || method === 'HEAD';
  const isProdHost = url.hostname === WWW_HOST || url.hostname === APEX_HOST;
  const isAssetOrApi = url.pathname.startsWith('/api/') || url.pathname.startsWith('/_astro/');

  // --- SEO: single-hop 301 canonicalization (host, scheme, trailing slash, legacy redirects, lowercase slugs) ---
  if (isNavMethod && !isAssetOrApi) {
    let scheme = url.protocol.replace(':', '');
    if (isProdHost) {
      const cfVisitor = context.request.headers.get('cf-visitor');
      if (cfVisitor) {
        try { scheme = JSON.parse(cfVisitor).scheme || scheme; } catch {}
      }
    }

    const needsHostOrSchemeRedirect = isProdHost && (url.hostname === WWW_HOST || scheme === 'http');

    // Compute canonical path in one pass (NO trailing slash on non-root paths)
    let targetPath = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : '/';
    if (!targetPath) targetPath = '/';

    // /blog/page/1 -> /blog
    if (targetPath === '/blog/page/1') {
      targetPath = '/blog';
    }

    // /teachers -> /
    if (targetPath === '/teachers') {
      targetPath = '/';
    }

    // Legacy consolidated post redirects (301)
    const lowerClean = targetPath.toLowerCase();
    if (LEGACY_REDIRECTS[lowerClean]) {
      targetPath = LEGACY_REDIRECTS[lowerClean];
    } else if (/^\/(blog|courses)\//.test(targetPath) && /[A-Z]/.test(targetPath)) {
      // Uppercase blog/course slugs -> lowercase canonical slug
      targetPath = lowerClean;
    }

    const needsPathRedirect = targetPath !== url.pathname;

    if (needsHostOrSchemeRedirect || needsPathRedirect) {
      const targetOrigin = isProdHost ? `https://${APEX_HOST}` : url.origin;
      const targetUrl = new URL(targetPath + url.search, targetOrigin);
      return context.redirect(targetUrl.toString(), 301);
    }
  }

  let siteSettings: any = {
    whatsapp: DEFAULT_WHATSAPP
  };

  context.locals.siteSettings = siteSettings;
  context.locals.whatsapp = siteSettings.whatsapp;

  return next();
});
