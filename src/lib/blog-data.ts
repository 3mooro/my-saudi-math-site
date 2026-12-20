import { LEGACY_REDIRECTS, getCleanDescription } from './seo-overrides';

export const POSTS_PER_PAGE = 15;

export interface BlogCardPost {
	id: string;
	slug: string;
	data: {
		title: string;
		description: string;
		pubDate: Date;
		heroImage?: string | null;
	};
}

export interface PaginatedBlogResult {
	posts: BlogCardPost[];
	totalPosts: number;
	totalPages: number;
	currentPage: number;
	dbError: string;
}

const EXCLUDED_SLUGS = Object.keys(LEGACY_REDIRECTS)
	.filter((p) => p.startsWith('/blog/'))
	.map((p) => p.slice('/blog/'.length).toLowerCase());

export async function fetchPaginatedBlogPosts(
	db: any,
	page: number,
	searchQuery = ''
): Promise<PaginatedBlogResult> {
	const currentPage = Math.max(1, Math.floor(page));
	const trimmedQuery = searchQuery.trim();
	let dbError = '';

	if (!db) {
		return {
			posts: [],
			totalPosts: 0,
			totalPages: 1,
			currentPage,
			dbError: 'DB binding is undefined in env.',
		};
	}

	try {
		const whereClauses: string[] = [];
		const bindParams: any[] = [];

		if (EXCLUDED_SLUGS.length > 0) {
			const placeholders = EXCLUDED_SLUGS.map(() => '?').join(', ');
			whereClauses.push(`LOWER(slug) NOT IN (${placeholders})`);
			bindParams.push(...EXCLUDED_SLUGS);
		}

		if (trimmedQuery) {
			whereClauses.push(`(LOWER(title) LIKE ? OR LOWER(description) LIKE ?)`);
			const likeVal = `%${trimmedQuery.toLowerCase()}%`;
			bindParams.push(likeVal, likeVal);
		}

		const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

		const countRow: any = await db
			.prepare(`SELECT COUNT(*) as total FROM blog ${whereSql}`)
			.bind(...bindParams)
			.first();

		const totalPosts = Number(countRow?.total || 0);
		const totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE));
		const offset = (currentPage - 1) * POSTS_PER_PAGE;

		const { results } = await db
			.prepare(
				`SELECT slug, title, description, pubDate, heroImage
				 FROM blog
				 ${whereSql}
				 ORDER BY pubDate DESC
				 LIMIT ? OFFSET ?`
			)
			.bind(...bindParams, POSTS_PER_PAGE, offset)
			.all();

		const posts: BlogCardPost[] = (results || []).map((post: any) => {
			const canonicalSlug = String(post.slug || '').toLowerCase();
			return {
				id: canonicalSlug,
				slug: canonicalSlug,
				data: {
					title: post.title,
					description: getCleanDescription(canonicalSlug, post.description),
					pubDate: new Date(post.pubDate),
					heroImage:
						post.heroImage && String(post.heroImage).startsWith('data:')
							? `/api/blog-image/${canonicalSlug}`
							: post.heroImage,
				},
			};
		});

		return {
			posts,
			totalPosts,
			totalPages,
			currentPage,
			dbError,
		};
	} catch (e: any) {
		console.error('D1 Blog Pagination Fetch Error:', e);
		dbError = 'Error: ' + (e?.message || String(e));
		return {
			posts: [],
			totalPosts: 0,
			totalPages: 1,
			currentPage,
			dbError,
		};
	}
}
