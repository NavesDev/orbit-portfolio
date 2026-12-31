import type { ContentPatch, Stored } from '../../dto/content.ts';
import { ContentConflictError } from '../../errors/content-conflict-error.ts';
import { ContentNotFoundError } from '../../errors/content-not-found-error.ts';
import type { ContentRepository } from '../../ports/content-repository.ts';
import type { IdGenerator } from '../../ports/id-generator.ts';

/**
 * The five operations an author has on a resource (FR-38 to FR-41).
 *
 * One class per resource rather than one per operation: list, get, create,
 * update and delete share a single definition of what valid content is, and
 * `build` is it. Both create and update assemble the complete content and pass
 * it through `build`, so an edit cannot skip a rule that creation enforces.
 */
export abstract class ManageContent<Item extends { readonly id: string }, Content extends object> {
  /** What the resource is called in a message to the author. */
  protected abstract readonly resource: string;

  constructor(
    private readonly repository: ContentRepository<Item>,
    private readonly ids: IdGenerator,
  ) {}

  /** Content for a new item before the author's fields are applied. */
  protected abstract defaults(): Partial<Content>;
  /** Fields a new item always has, whatever the author sent. */
  protected abstract enforcedOnCreate(): Partial<Content>;
  protected abstract build(id: string, content: Content): Item;
  protected abstract persist(item: Item, content: Content): Promise<void>;
  protected abstract toContent(item: Item): Promise<Content>;
  /** What the author must repeat to delete the item. */
  protected abstract nameOf(item: Item): string;

  /** Rules about the change itself rather than the result. None by default. */
  protected checkChange(_before: Content, _after: Content): void {}

  async list(): Promise<Stored<Content>[]> {
    const items = await this.repository.listAll();

    return Promise.all(items.map((item) => this.toStored(item)));
  }

  async get(id: string): Promise<Stored<Content>> {
    return this.toStored(await this.require(id));
  }

  async create(patch: ContentPatch<Content>): Promise<Stored<Content>> {
    /*
     * The cast is the boundary between "what was sent" and "what is valid".
     * A missing required field is still missing here, and `build` rejects it.
     */
    const content = {
      ...this.defaults(),
      ...withoutUndefined(patch),
      ...this.enforcedOnCreate(),
    } as Content;

    return this.store(this.ids.next(), content);
  }

  async update(id: string, patch: ContentPatch<Content>): Promise<Stored<Content>> {
    const before = await this.toContent(await this.require(id));
    const after = { ...before, ...withoutUndefined(patch) } as Content;

    this.checkChange(before, after);

    return this.store(id, after);
  }

  /**
   * Permanent (FR-41). `confirmation` must be the item's current name, so an id
   * copied from the wrong row deletes nothing. Returns what was removed.
   */
  async delete(id: string, confirmation: string): Promise<Stored<Content>> {
    const item = await this.require(id);
    const name = this.nameOf(item);

    if (confirmation !== name) {
      throw new ContentConflictError(
        'confirm',
        `To delete this ${this.resource}, confirm with its exact name: "${name}".`,
      );
    }

    const removed = await this.toStored(item);
    await this.repository.delete(id);

    return removed;
  }

  private async store(id: string, content: Content): Promise<Stored<Content>> {
    const item = this.build(id, content);
    await this.persist(item, content);

    return this.get(id);
  }

  private async require(id: string): Promise<Item> {
    const item = await this.repository.findById(id);

    if (item === null) {
      throw new ContentNotFoundError(this.resource, id);
    }

    return item;
  }

  private async toStored(item: Item): Promise<Stored<Content>> {
    return { id: item.id, ...(await this.toContent(item)) };
  }
}

function withoutUndefined(patch: object): object {
  return Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
}
