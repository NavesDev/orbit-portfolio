import type { Pool } from 'pg';

import type { Queryable } from './repositories/base.repository.ts';

/**
 * Runs `work` in a transaction that no other call with the same `key` overlaps.
 *
 * An edit reads an item, changes it and stores the whole of it. Two at once
 * would each store what they read, so one would undo the other, and an edit
 * that overlaps a deletion would insert the item again. MCP clients do call
 * several tools at once.
 *
 * `work` must use only the `db` it receives: with a second connection per
 * call, enough simultaneous calls would wait on each other for one.
 */
export async function exclusively<Output>(
  pool: Pool,
  key: string,
  work: (db: Queryable) => Promise<Output>,
): Promise<Output> {
  const client = await pool.connect();
  let broken: Error | undefined;
  // A dropped connection is also an event, and one nobody hears ends the process.
  const onError = (error: Error) => {
    broken = error;
  };
  client.on('error', onError);

  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [key]);
    const output = await work(client);
    await client.query('COMMIT');

    return output;
  } catch (error) {
    await client.query('ROLLBACK').catch(onError);
    throw error;
  } finally {
    client.release(broken);
    client.off('error', onError);
  }
}
