export const prerender = false;
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { LEGACY_REDIRECTS, SITE_URL } from '../lib/seo-overrides';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site ? site.toString() : SITE_URL).replace(/\/+$/, '');
  const today = new Date().toISOString().split('T')[0];

  const staticUrls: { loc: string; lastmod?: string; priority: string; changefreq: string }[] = [
    { loc: `${baseUrl}/`, lastmod: today, priority: '1.0', changefreq: 'daily' },
    { loc: `${baseUrl}/courses`, lastmod: today, priority: '0.9', changefreq: 'daily' },
    { loc: `${baseUrl}/blog`, lastmod: today, priority: '0.9', changefreq: 'daily' },
    { loc: `${baseUrl}/about`, lastmod: today, priority: '0.7', changefreq: 'weekly' },
    { loc: `${baseUrl}/contact`, lastmod: today, priority: '0.8', changefreq: 'monthly' },
    { loc: `${baseUrl}/uae`, lastmod: today, priority: '0.7', changefreq: 'weekly' },
  ];

  let blogUrls: { loc: string; lastmod?: string; priority: string; changefreq: string }[] = [];
  let courseUrls: { loc: string; lastmod?: string; priority: string; changefreq: string }[] = [];

  try {
    const db = env?.DB;
    if (db) {
      // Fetch canonical 200-OK blog articles (exclude legacy redirected slugs)
      const { results: blogRows } = await db
        .prepare("SELECT slug, pubDate, updated_at FROM blog ORDER BY pubDate DESC")
        .all();
      if (blogRows && blogRows.length > 0) {
        const seenBlog = new Set<string>();
        blogUrls = (blogRows as any[])
          .map((b) => {
            const slug = String(b.slug || '').trim().toLowerCase();
            if (!slug || seenBlog.has(slug) || LEGACY_REDIRECTS[`/blog/${slug}`]) return null;
            seenBlog.add(slug);

            let dateStr: string | undefined;
            try {
              const d = new Date(b.updated_at || b.pubDate);
              if (!isNaN(d.getTime())) dateStr = d.toISOString().split('T')[0];
            } catch {}

            return {
              loc: `${baseUrl}/blog/${encodeURIComponent(slug)}`,
              lastmod: dateStr,
              priority: '0.85',
              changefreq: 'weekly',
            };
          })
          .filter(Boolean) as { loc: string; lastmod?: string; priority: string; changefreq: string }[];
      }

      // Fetch courses
      const { results: courseRows } = await db
        .prepare("SELECT slug, updated_at, created_at FROM courses ORDER BY id DESC")
        .all();
      if (courseRows && courseRows.length > 0) {
        const seenCourses = new Set<string>();
        courseUrls = (courseRows as any[])
          .map((c) => {
            const slug = String(c.slug || '').trim().toLowerCase();
            if (!slug || seenCourses.has(slug)) return null;
            seenCourses.add(slug);

            let dateStr: string | undefined;
            try {
              const d = new Date(c.updated_at || c.created_at);
              if (!isNaN(d.getTime())) dateStr = d.toISOString().split('T')[0];
            } catch {}

            return {
              loc: `${baseUrl}/courses/${encodeURIComponent(slug)}`,
              lastmod: dateStr,
              priority: '0.85',
              changefreq: 'weekly',
            };
          })
          .filter(Boolean) as { loc: string; lastmod?: string; priority: string; changefreq: string }[];
      }
    }
  } catch (err) {
    console.error("Error generating dynamic sitemap from D1:", err);
  }

  const allUrls = [...staticUrls, ...courseUrls, ...blogUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml.trim(), {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
};
