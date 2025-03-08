import pg from "pg";
import database from "../lib/setup/database.js";

export interface TemporaryPhoto {
  id: number;
  key: string;
}

type Queryable = pg.Pool | pg.PoolClient;

export const countTemporaryPhotos = async (): Promise<number> => {
  const pool = database.getPool();
  const result = await pool.query("SELECT COUNT(*)::int AS count FROM temporary_photos");
  return result.rows[0].count;
};

export const findTemporaryPhotoKey = async (index: number): Promise<string | null> => {
  const pool = database.getPool();
  const result = await pool.query(
    "SELECT key FROM temporary_photos ORDER BY id OFFSET $1 LIMIT 1",
    [index - 1]
  );
  return result.rows[0]?.key ?? null;
};

export const createTemporaryPhotos = async (keys: readonly string[]): Promise<void> => {
  const pool = database.getPool();
  await pool.query(
    `INSERT INTO temporary_photos (key)
     SELECT key FROM unnest($1::text[]) WITH ORDINALITY AS photos (key, position)
     ORDER BY position`,
    [keys]
  );
};

export const lockTemporaryPhotos = async (db: Queryable): Promise<TemporaryPhoto[]> => {
  const result = await db.query("SELECT id, key FROM temporary_photos ORDER BY id FOR UPDATE");
  return result.rows;
};

export const deleteTemporaryPhotos = async (ids: readonly number[], db: Queryable): Promise<void> => {
  await db.query("DELETE FROM temporary_photos WHERE id = ANY($1::int[])", [ids]);
};

export const deleteAllTemporaryPhotos = async (): Promise<string[]> => {
  const pool = database.getPool();
  const result = await pool.query("DELETE FROM temporary_photos RETURNING key");
  return result.rows.map((row: { key: string }) => row.key);
};
