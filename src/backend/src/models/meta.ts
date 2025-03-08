import database from "../lib/setup/database.js";

export const findManaged = async (): Promise<number> => {
  const pool = database.getPool();
  const result = await pool.query("SELECT managed FROM meta WHERE id = 1");
  return result.rows[0]?.managed ?? 0;
};

export const updateManaged = async (managed: number): Promise<number> => {
  const pool = database.getPool();
  const result = await pool.query(
    `INSERT INTO meta (id, managed) VALUES (1, $1)
     ON CONFLICT (id) DO UPDATE SET managed = EXCLUDED.managed
     RETURNING managed`,
    [managed]
  );
  return result.rows[0].managed;
};
