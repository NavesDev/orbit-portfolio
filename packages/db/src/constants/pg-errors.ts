/** PostgreSQL SQLSTATE values this package gives a meaning to. */
export const UNIQUE_VIOLATION = '23505';
export const FOREIGN_KEY_VIOLATION = '23503';
export const CHECK_VIOLATION = '23514';
export const NOT_NULL_VIOLATION = '23502';
/** Class 22, "data exception": a value the column type cannot hold. */
export const DATA_EXCEPTION_CLASS = '22';

/** The column an author would recognise, by the unique index that protects it. */
export const FIELD_BY_UNIQUE_INDEX: Readonly<Record<string, string>> = {
  ux_projects__slug: 'slug',
  ux_skills__name: 'name',
};
