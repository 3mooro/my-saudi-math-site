-- Permanent D1 update for keyword-stuffed meta description (also enforced at runtime in src/lib/seo-overrides.ts)
UPDATE blog
SET description = 'تعرف على أفضل طرق تدريس المناهج السعودية أونلاين مع أكاديمية KSA: دروس خصوصية تفاعلية لجميع المراحل، متابعة دورية، وتأسيس قوي للقدرات والتحصيلي.'
WHERE LOWER(slug) = 'ksaademy-saudi-curriculum-success';
