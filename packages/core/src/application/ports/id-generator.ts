/** An id for a new entity. A port so a use case can be tested with a known one. */
export interface IdGenerator {
  next(): string;
}
