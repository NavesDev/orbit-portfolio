-- A skill's logo, shown in the skills orbit in place of its name: one raster
-- image, a path on the site or an https URL.
--
-- The rows below are filled here because their files ship in the same
-- deployment (apps/web/public/skills). The column is new, so nothing the author
-- wrote can be overwritten. On an empty database this updates nothing.
-- data-model.md § 2

ALTER TABLE skills
  ADD COLUMN image_url text;

UPDATE skills
   SET image_url = logos.url,
       updated_at = now()
  FROM (VALUES
         ('HTML', '/skills/html.png'),
         ('CSS', '/skills/css.png'),
         ('JavaScript', '/skills/javascript.png'),
         ('TypeScript', '/skills/typescript.png'),
         ('React', '/skills/react.png'),
         ('Next.js', '/skills/next-js.png'),
         ('Java', '/skills/java.png'),
         ('Hibernate', '/skills/hibernate.png'),
         ('Ruby on Rails', '/skills/ruby-on-rails.png'),
         ('Python', '/skills/python.png'),
         ('Node.js', '/skills/node-js.png'),
         ('SQL', '/skills/sql.png'),
         ('PostgreSQL', '/skills/postgresql.png'),
         ('Groovy', '/skills/groovy.png'),
         ('Git', '/skills/git.png'),
         ('GitLab', '/skills/gitlab.png'),
         ('CI/CD', '/skills/ci-cd.png'),
         ('JUnit', '/skills/junit.png'),
         ('TDD', '/skills/tdd.png'),
         ('Selenium', '/skills/selenium.png'),
         ('Claude Code', '/skills/claude-code.png'),
         ('Docker', '/skills/docker.png'),
         ('Vercel', '/skills/vercel.png')
       ) AS logos (name, url)
 WHERE skills.name = logos.name;
