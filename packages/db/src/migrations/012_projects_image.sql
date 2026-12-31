-- A project's screenshots, shown instead of `visual_svg` when there are any.
-- In order: the first is the cover, the second replaces it on hover, and the
-- project page shows all of them.
--
-- The rows below are filled here because their files ship in the same
-- deployment (apps/web/public/projects). The column is new, so nothing the
-- author wrote can be overwritten. On an empty database this updates nothing.
-- data-model.md § 3

ALTER TABLE projects
  ADD COLUMN image_urls text[] NOT NULL DEFAULT '{}',
  ADD CONSTRAINT ck_projects__image_urls CHECK (cardinality(image_urls) <= 8);

UPDATE projects
   SET image_urls = shots.urls,
       updated_at = now()
  FROM (VALUES
         ('orbit-portfolio', ARRAY['/projects/orbit-portfolio.webp', '/projects/orbit-portfolio-2.webp',
                                   '/projects/orbit-portfolio-3.webp', '/projects/orbit-portfolio-4.webp']),
         ('navi', ARRAY['/projects/navi.webp', '/projects/navi-2.webp', '/projects/navi-3.webp']),
         ('personal-dashboard', ARRAY['/projects/personal-dashboard.webp', '/projects/personal-dashboard-2.webp',
                                      '/projects/personal-dashboard-3.webp', '/projects/personal-dashboard-4.webp'])
       ) AS shots (slug, urls)
 WHERE projects.slug = shots.slug;
