-- Sign-in and OAuth tables for the authentication library (better-auth 1.7).
--
-- Column names are the library's, quoted because they are camelCase: it writes
-- these rows, not this package, and renaming each column would be one more
-- mapping to keep correct on every upgrade. Only the table names follow this
-- repository, with the `auth_` prefix.
--
-- The definitions come from the library's own schema generator. It checks them
-- on first use and refuses to run on a mismatch, so an upgrade that needs
-- another column fails closed until a migration adds it.
-- data-model.md § Conventions

CREATE TABLE auth_users (
  "id" text not null primary key,
  "name" text not null,
  "email" text not null unique,
  "emailVerified" boolean not null,
  "image" text,
  "createdAt" timestamptz default CURRENT_TIMESTAMP not null,
  "updatedAt" timestamptz default CURRENT_TIMESTAMP not null
);

CREATE TABLE auth_sessions (
  "id" text not null primary key,
  "expiresAt" timestamptz not null,
  "token" text not null unique,
  "createdAt" timestamptz default CURRENT_TIMESTAMP not null,
  "updatedAt" timestamptz not null,
  "ipAddress" text,
  "userAgent" text,
  "userId" text not null references "auth_users" ("id") on delete cascade
);

CREATE TABLE auth_accounts (
  "id" text not null primary key,
  "accountId" text not null,
  "providerId" text not null,
  "userId" text not null references "auth_users" ("id") on delete cascade,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope" text,
  "password" text,
  "createdAt" timestamptz default CURRENT_TIMESTAMP not null,
  "updatedAt" timestamptz not null
);

CREATE TABLE auth_verifications (
  "id" text not null primary key,
  "identifier" text not null,
  "value" text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz default CURRENT_TIMESTAMP not null,
  "updatedAt" timestamptz default CURRENT_TIMESTAMP not null
);

CREATE TABLE auth_jwks (
  "id" text not null primary key,
  "publicKey" text not null,
  "privateKey" text not null,
  "createdAt" timestamptz not null,
  "expiresAt" timestamptz,
  "alg" text,
  "crv" text
);

CREATE TABLE auth_oauth_clients (
  "id" text not null primary key,
  "clientId" text not null unique,
  "clientSecret" text,
  "clientDiscoveryId" text,
  "disabled" boolean,
  "skipConsent" boolean,
  "enableEndSession" boolean,
  "subjectType" text,
  "scopes" jsonb,
  "clientCredentialsScopes" jsonb,
  "userId" text references "auth_users" ("id") on delete cascade,
  "createdAt" timestamptz,
  "updatedAt" timestamptz,
  "name" text,
  "uri" text,
  "icon" text,
  "contacts" jsonb,
  "tos" text,
  "policy" text,
  "softwareId" text,
  "softwareVersion" text,
  "softwareStatement" text,
  "redirectUris" jsonb not null,
  "postLogoutRedirectUris" jsonb,
  "backchannelLogoutUri" text,
  "backchannelLogoutSessionRequired" boolean,
  "tokenEndpointAuthMethod" text,
  "applicationType" text,
  "jwks" text,
  "jwksUri" text,
  "grantTypes" jsonb,
  "responseTypes" jsonb,
  "requirePKCE" boolean,
  "dpopBoundAccessTokens" boolean,
  "referenceId" text,
  "metadata" jsonb
);

CREATE TABLE auth_oauth_resources (
  "id" text not null primary key,
  "identifier" text not null unique,
  "name" text not null,
  "accessTokenTtl" integer,
  "refreshTokenTtl" integer,
  "signingAlgorithm" text,
  "signingKeyId" text,
  "allowedScopes" jsonb,
  "customClaims" jsonb,
  "dpopBoundAccessTokensRequired" boolean,
  "disabled" boolean,
  "createdAt" timestamptz,
  "updatedAt" timestamptz,
  "policyVersion" integer,
  "metadata" jsonb
);

CREATE TABLE auth_oauth_client_resources (
  "id" text not null primary key,
  "clientId" text not null references "auth_oauth_clients" ("clientId") on delete cascade,
  "resourceId" text not null references "auth_oauth_resources" ("identifier") on delete cascade,
  "metadata" jsonb,
  "createdAt" timestamptz
);

CREATE TABLE auth_oauth_refresh_tokens (
  "id" text not null primary key,
  "token" text not null unique,
  "clientId" text not null references "auth_oauth_clients" ("clientId") on delete cascade,
  "sessionId" text references "auth_sessions" ("id") on delete set null,
  "userId" text not null references "auth_users" ("id") on delete cascade,
  "referenceId" text,
  "authorizationCodeId" text,
  "resources" jsonb,
  "requestedUserInfoClaims" jsonb,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null,
  "revoked" timestamptz,
  "rotatedAt" timestamptz,
  "rotationReplayResponse" text,
  "rotationReplayExpiresAt" timestamptz,
  "authTime" timestamptz,
  "confirmation" jsonb,
  "scopes" jsonb not null
);

CREATE TABLE auth_oauth_access_tokens (
  "id" text not null primary key,
  "token" text not null unique,
  "clientId" text not null references "auth_oauth_clients" ("clientId") on delete cascade,
  "sessionId" text references "auth_sessions" ("id") on delete set null,
  "userId" text references "auth_users" ("id") on delete cascade,
  "referenceId" text,
  "authorizationCodeId" text,
  "resources" jsonb,
  "requestedUserInfoClaims" jsonb,
  "refreshId" text references "auth_oauth_refresh_tokens" ("id") on delete cascade,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null,
  "revoked" timestamptz,
  "confirmation" jsonb,
  "scopes" jsonb not null
);

CREATE TABLE auth_oauth_consents (
  "id" text not null primary key,
  "clientId" text not null references "auth_oauth_clients" ("clientId") on delete cascade,
  "userId" text references "auth_users" ("id") on delete cascade,
  "referenceId" text,
  "resources" jsonb,
  "requestedUserInfoClaims" jsonb,
  "scopes" jsonb not null,
  "createdAt" timestamptz not null,
  "updatedAt" timestamptz not null
);

CREATE TABLE auth_oauth_client_assertions (
  "id" text not null primary key,
  "expiresAt" timestamptz not null
);

CREATE INDEX ix_auth_sessions__user_id
  ON auth_sessions ("userId");
CREATE INDEX ix_auth_accounts__user_id
  ON auth_accounts ("userId");
CREATE INDEX ix_auth_verifications__identifier
  ON auth_verifications ("identifier");
CREATE INDEX ix_auth_oauth_clients__user_id
  ON auth_oauth_clients ("userId");
CREATE INDEX ix_auth_oauth_client_resources__client_id
  ON auth_oauth_client_resources ("clientId");
CREATE INDEX ix_auth_oauth_client_resources__resource_id
  ON auth_oauth_client_resources ("resourceId");
CREATE INDEX ix_auth_oauth_refresh_tokens__client_id
  ON auth_oauth_refresh_tokens ("clientId");
CREATE INDEX ix_auth_oauth_refresh_tokens__session_id
  ON auth_oauth_refresh_tokens ("sessionId");
CREATE INDEX ix_auth_oauth_refresh_tokens__user_id
  ON auth_oauth_refresh_tokens ("userId");
CREATE INDEX ix_auth_oauth_refresh_tokens__authorization_code_id
  ON auth_oauth_refresh_tokens ("authorizationCodeId");
CREATE INDEX ix_auth_oauth_access_tokens__client_id
  ON auth_oauth_access_tokens ("clientId");
CREATE INDEX ix_auth_oauth_access_tokens__session_id
  ON auth_oauth_access_tokens ("sessionId");
CREATE INDEX ix_auth_oauth_access_tokens__user_id
  ON auth_oauth_access_tokens ("userId");
CREATE INDEX ix_auth_oauth_access_tokens__authorization_code_id
  ON auth_oauth_access_tokens ("authorizationCodeId");
CREATE INDEX ix_auth_oauth_access_tokens__refresh_id
  ON auth_oauth_access_tokens ("refreshId");
CREATE INDEX ix_auth_oauth_consents__client_id
  ON auth_oauth_consents ("clientId");
CREATE INDEX ix_auth_oauth_consents__user_id
  ON auth_oauth_consents ("userId");
CREATE UNIQUE INDEX ux_auth_oauth_client_resources__client_id_resource_id
  ON auth_oauth_client_resources ("clientId", "resourceId");
