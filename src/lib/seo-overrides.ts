export const SITE_URL = 'https://ksaacademy.online';

export const LEGACY_REDIRECTS: Record<string, string> = {
	'/blog/best-teachers-qatari-curriculum': '/',
	'/blog/best-specialized-teachers-qatari-curriculum': '/',
	'/blog/how-to-choose-the-best-private-tutor-saudi-curriculum': '/blog/how-to-choose-the-right-private-tutor-curriculum-in-person-vs-online',
	'/blog/online-private-tutoring-saudi-curriculum-ksa-academy': '/blog/back-to-school-private-tutoring-saudi-curriculum',
	'/blog/english-language-foundation-and-teaching-guide': '/blog/teaching-english-saudi-curriculum-guide',
	'/blog/english-from-zero': '/blog/english-basics',
	'/blog/best-english-teachers-math': '/blog/best-math-teachers-saudi-curriculum',
	'/blog/algebra-basicss': '/blog/algebra-basics',
};

// Rewritten natural Arabic meta descriptions (140-155 chars) for legacy posts
// whose D1 description column contains keyword-stuffed comma lists.
export const META_DESCRIPTION_OVERRIDES: Record<string, string> = {
	'ksaademy-saudi-curriculum-success':
		'تعرف على أفضل طرق تدريس المناهج السعودية أونلاين مع أكاديمية KSA: دروس خصوصية تفاعلية لجميع المراحل، متابعة دورية، وتأسيس قوي للقدرات والتحصيلي.',
};

export function normalizeCanonicalPath(pathname: string): string {
	if (!pathname || pathname === '/') return '/';
	let clean = pathname.replace(/\/+$/, '');
	if (!clean) return '/';
	if (clean === '/blog/page/1') return '/blog';
	if (/^\/(blog|courses)\//.test(clean)) {
		clean = clean.toLowerCase();
	}
	return clean;
}

export function buildCanonicalUrl(pathname: string, site?: URL | string): string {
	const base = (site ? String(site) : SITE_URL).replace(/\/+$/, '');
	const normalized = normalizeCanonicalPath(pathname);
	return normalized === '/' ? `${base}/` : `${base}${normalized}`;
}

export function getCleanDescription(slug: string | undefined | null, rawDescription?: string | null): string {
	const key = String(slug || '').toLowerCase();
	if (key && META_DESCRIPTION_OVERRIDES[key]) {
		return META_DESCRIPTION_OVERRIDES[key];
	}
	return (rawDescription || '').trim();
}
