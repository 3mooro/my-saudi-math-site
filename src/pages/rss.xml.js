import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { LEGACY_REDIRECTS, getCleanDescription } from '../lib/seo-overrides';
import { env } from 'cloudflare:workers';

export async function GET(context) {
	let posts = [];
	try {
		const db = env.DB;
		const { results } = await db.prepare("SELECT slug, title, description, pubDate FROM blog ORDER BY pubDate DESC").all();
		if (results) {
			posts = results.filter((post) => !LEGACY_REDIRECTS[`/blog/${String(post.slug).toLowerCase()}`]);
		}
	} catch (e) {
		console.error("D1 Fetch Error:", e);
	}

	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		trailingSlash: false,
		items: posts.map((post) => ({
			title: post.title,
			description: getCleanDescription(post.slug, post.description),
			pubDate: new Date(post.pubDate),
			link: `/blog/${String(post.slug).toLowerCase()}`,
		})),
	});
}
