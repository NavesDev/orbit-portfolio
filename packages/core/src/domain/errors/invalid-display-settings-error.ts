import { DomainError } from './domain-error.ts';

export class InvalidDisplaySettingsError extends DomainError {
  /** The setting that was refused. */
  readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}
