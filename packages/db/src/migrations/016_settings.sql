-- What the author sets about the site itself. One row at most: `id` can only be
-- true. No row means the defaults, which live in the domain.
-- data-model.md § 7

CREATE TABLE settings (
  id                      boolean     NOT NULL DEFAULT true,
  featured_projects_limit smallint    NOT NULL,
  timeline_page_size      smallint    NOT NULL,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT pk_settings PRIMARY KEY (id),
  CONSTRAINT ck_settings__single_row CHECK (id),
  CONSTRAINT ck_settings__featured_projects_range
    CHECK (featured_projects_limit BETWEEN 1 AND 50),
  CONSTRAINT ck_settings__timeline_page_range
    CHECK (timeline_page_size BETWEEN 1 AND 50)
);
