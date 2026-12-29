import database from "../lib/setup/database.js";

export type HouseType = 1 | 2;

export interface House {
  id: string;
  type: 0 | HouseType;
  title: string;
  address: string;
  description: string;
  tip: string;
  wc: number;
  available: boolean;
  suite: boolean;
  elevator: boolean;
  dinningroom: boolean;
  balcony: boolean;
  gardin: boolean;
  photos: number;
  published_at: Date;
  updated_at: Date;
}

export const updatableHouseColumns = [
  "title",
  "address",
  "description",
  "tip",
  "wc",
  "suite",
  "elevator",
  "dinningroom",
  "balcony",
  "gardin",
] as const;

export type HouseUpdate = Partial<Pick<House, (typeof updatableHouseColumns)[number]>>;

export type HouseInput = Required<HouseUpdate> & {
  id: string;
  type: HouseType;
  images: string[];
};

const houseColumns = "id, type, title, address, description, tip, wc, available, suite, elevator, dinningroom, balcony, gardin, cardinality(images) AS photos, published_at, updated_at";

export interface HouseCounts {
  total: number;
  available: number;
}

export const findHouses = async (
  type: HouseType | undefined,
  rented: boolean,
  limit: number,
  offset: number
): Promise<House[]> => {
  const pool = database.getPool();
  const result = await pool.query(
    `SELECT ${houseColumns} FROM houses
     WHERE ($1::smallint IS NULL OR type = $1) AND (available OR $2)
     ORDER BY available DESC, published_at DESC, id
     LIMIT $3 OFFSET $4`,
    [type ?? null, rented, limit, offset]
  );
  return result.rows;
};

export const countHouses = async (type: HouseType | undefined, rented: boolean): Promise<HouseCounts> => {
  const pool = database.getPool();
  const result = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE available OR $2)::int AS total, COUNT(*) FILTER (WHERE available)::int AS available
     FROM houses WHERE $1::smallint IS NULL OR type = $1`,
    [type ?? null, rented]
  );
  return result.rows[0];
};

export const findHouseIds = async (): Promise<string[]> => {
  const pool = database.getPool();
  const result = await pool.query("SELECT id FROM houses ORDER BY published_at DESC");
  return result.rows.map((row: { id: string }) => row.id);
};

export const findHouseById = async (id: string): Promise<House | null> => {
  const pool = database.getPool();
  const result = await pool.query(`SELECT ${houseColumns} FROM houses WHERE id = $1`, [id]);
  return result.rows[0] || null;
};

export const houseExists = async (id: string): Promise<boolean> => {
  const pool = database.getPool();
  const result = await pool.query("SELECT 1 FROM houses WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
};

export const findHouseImageKey = async (id: string, index: number): Promise<string | null> => {
  const pool = database.getPool();
  const result = await pool.query("SELECT images[$2::int] AS key FROM houses WHERE id = $1", [id, index]);
  return result.rows[0]?.key ?? null;
};

export const findHouseImages = async (id: string): Promise<string[] | null> => {
  const pool = database.getPool();
  const result = await pool.query("SELECT images FROM houses WHERE id = $1", [id]);
  return result.rows[0]?.images ?? null;
};

export const replaceHouseImages = async (
  id: string,
  current: readonly string[],
  images: readonly string[]
): Promise<House | null> => {
  const pool = database.getPool();
  const result = await pool.query(
    `UPDATE houses SET images = $3, updated_at = NOW() WHERE id = $1 AND images = $2 RETURNING ${houseColumns}`,
    [id, current, images]
  );
  return result.rows[0] || null;
};

export const createHouse = async (input: HouseInput): Promise<House> => {
  const pool = database.getPool();
  const result = await pool.query(
    `INSERT INTO houses (id, type, title, address, description, tip, wc, available, suite, elevator, dinningroom, balcony, gardin, images, published_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, true, $8, $9, $10, $11, $12, $13, NOW())
     RETURNING ${houseColumns}`,
    [
      input.id,
      input.type,
      input.title,
      input.address,
      input.description,
      input.tip,
      input.wc,
      input.suite,
      input.elevator,
      input.dinningroom,
      input.balcony,
      input.gardin,
      input.images,
    ]
  );
  return result.rows[0];
};

export const updateHouse = async (id: string, update: HouseUpdate): Promise<House | null> => {
  const fields: string[] = [];
  const values: unknown[] = [];

  for (const column of updatableHouseColumns) {
    const value = update[column];
    if (value !== undefined) {
      values.push(value);
      fields.push(`${column} = $${values.length}`);
    }
  }

  if (fields.length === 0) {
    return findHouseById(id);
  }

  values.push(id);
  const pool = database.getPool();
  const result = await pool.query(
    `UPDATE houses SET ${fields.join(", ")}, updated_at = NOW() WHERE id = $${values.length} RETURNING ${houseColumns}`,
    values
  );
  return result.rows[0] || null;
};

export const toggleHouse = async (id: string): Promise<House | null> => {
  const pool = database.getPool();
  const result = await pool.query(
    `UPDATE houses
     SET available = NOT available,
         published_at = CASE WHEN available THEN published_at ELSE NOW() END,
         updated_at = NOW()
     WHERE id = $1
     RETURNING ${houseColumns}`,
    [id]
  );
  return result.rows[0] || null;
};

export const deleteHouse = async (id: string): Promise<string[] | null> => {
  const pool = database.getPool();
  const result = await pool.query("DELETE FROM houses WHERE id = $1 RETURNING images", [id]);
  return result.rows[0]?.images ?? null;
};
