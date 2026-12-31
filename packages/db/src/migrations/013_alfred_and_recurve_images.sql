-- The author created Alfred and Recurve through the MCP server, without their
-- screenshots. The images ship with the site (apps/web/public/projects), so
-- their paths are written here too. A list the author already filled stays.

UPDATE projects
   SET image_urls = shots.image_urls,
       updated_at = now()
  FROM (VALUES
         ('alfred', ARRAY['/projects/alfred.webp', '/projects/alfred-2.webp', '/projects/alfred-3.webp']),
         ('recurve', ARRAY['/projects/recurve.webp', '/projects/recurve-2.webp', '/projects/recurve-3.webp'])
       ) AS shots (slug, image_urls)
 WHERE projects.slug = shots.slug
   AND projects.image_urls = '{}';
