import { badRequest, notFound } from '../http/api-error';
import { findManagedResource, type ManagedResource } from './managed-content';

export function requireResource(name: string): ManagedResource {
  const resource = findManagedResource(name);

  if (resource === null) {
    throw notFound('There is no such resource.');
  }

  return resource;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw badRequest(null, 'The body must be valid JSON.');
  }
}
