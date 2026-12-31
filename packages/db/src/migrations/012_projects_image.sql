-- A project's screenshots, shown instead of `visual_svg` when present:
-- `image_url` is the cover, `hover_image_url` the one revealed under the pointer.
--
-- The rows below are filled here because their files ship in the same
-- deployment (apps/web/public/projects). The columns are new, so nothing the
-- author wrote can be overwritten. On an empty database this updates nothing.
-- data-model.md § 3

ALTER TABLE projects
  ADD COLUMN image_url varchar(2048),
  ADD COLUMN hover_image_url varchar(2048);

UPDATE projects
   SET image_url = '/projects/' || slug || '.webp',
       hover_image_url = '/projects/' || slug || '-hover.webp',
       updated_at = now()
 WHERE slug IN ('orbit-portfolio', 'navi', 'personal-dashboard');
