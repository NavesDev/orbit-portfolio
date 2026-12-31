-- Skills that go together, such as Java and JUnit. One row holds the relation in
-- both directions, and the order of its two ids keeps a pair from being stored
-- twice. Cascades from both sides: a relation means nothing without its skills.
--
-- The rows below start the author off. The table is new, so nothing the author
-- wrote can be overwritten, and a skill that does not exist is left out.
-- data-model.md § 2

CREATE TABLE skill_relations (
  skill_id         uuid NOT NULL,
  related_skill_id uuid NOT NULL,

  CONSTRAINT pk_skill_relations PRIMARY KEY (skill_id, related_skill_id),
  CONSTRAINT ck_skill_relations__order CHECK (skill_id < related_skill_id),
  CONSTRAINT fk_skill_relations__skill
    FOREIGN KEY (skill_id) REFERENCES skills (id) ON DELETE CASCADE,
  CONSTRAINT fk_skill_relations__related_skill
    FOREIGN KEY (related_skill_id) REFERENCES skills (id) ON DELETE CASCADE
);

CREATE INDEX ix_skill_relations__related_skill ON skill_relations (related_skill_id);

INSERT INTO skill_relations (skill_id, related_skill_id)
SELECT LEAST(a.id, b.id), GREATEST(a.id, b.id)
  FROM (VALUES
         ('Java', 'JUnit'),
         ('Java', 'Hibernate'),
         ('Java', 'Spring Boot'),
         ('Java', 'Liferay'),
         ('Java', 'Groovy'),
         ('Spring Boot', 'Hibernate'),
         ('Liferay', 'FreeMarker'),
         ('Liferay', 'Groovy'),
         ('SQL', 'PostgreSQL'),
         ('SQL', 'Hibernate'),
         ('HTML', 'CSS'),
         ('HTML', 'JavaScript'),
         ('CSS', 'JavaScript'),
         ('JavaScript', 'TypeScript'),
         ('JavaScript', 'Node.js'),
         ('TypeScript', 'React'),
         ('React', 'Next.js'),
         ('Next.js', 'Vercel'),
         ('JUnit', 'TDD'),
         ('JUnit', 'Selenium'),
         ('Git', 'GitLab'),
         ('GitLab', 'CI/CD'),
         ('Docker', 'CI/CD')
       ) AS pairs (one, other)
  JOIN skills a ON a.name = pairs.one
  JOIN skills b ON b.name = pairs.other;
