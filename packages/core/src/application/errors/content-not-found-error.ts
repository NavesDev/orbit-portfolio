import { ApplicationError } from './application-error.ts';

export class ContentNotFoundError extends ApplicationError {
  constructor(resource: string, id: string) {
    super(`No ${resource} has the id "${id}".`);
  }
}
