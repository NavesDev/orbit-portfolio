export const CONTENT_READ = 'content:read';
export const CONTENT_WRITE = 'content:write';
export const CONTENT_DELETE = 'content:delete';

export const CONTENT_SCOPES = [CONTENT_READ, CONTENT_WRITE, CONTENT_DELETE] as const;

export type ContentScope = (typeof CONTENT_SCOPES)[number];

/** Lets a client refresh its access instead of sending the author back to sign in. */
export const OFFLINE_ACCESS = 'offline_access';
