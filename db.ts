import * as SQLite from 'expo-sqlite';

export type TreasureHunt = 'none' | 'th' | 'sth';

export type Car = {
  id: number;
  name: string;
  series: string | null;
  year: number | null;
  color: string | null;
  toy_code: string | null;
  barcode: string | null;
  treasure_hunt: TreasureHunt;
  quantity: number;
  photo: string | null; // miniatura como data URI (≈15 KB)
  created_at: string;
};

export type NewCar = {
  name: string;
  series: string | null;
  year: number | null;
  color: string | null;
  toy_code: string | null;
  barcode: string | null;
  treasure_hunt: TreasureHunt;
  photo: string | null;
  quantity?: number;
};

export type Lookup = { cars: Car[]; by: 'code' | 'name' | 'barcode' | null };

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('mi-garage.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS cars (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          series TEXT,
          year INTEGER,
          color TEXT,
          toy_code TEXT,
          barcode TEXT,
          treasure_hunt TEXT NOT NULL DEFAULT 'none',
          quantity INTEGER NOT NULL DEFAULT 1,
          photo TEXT,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        CREATE INDEX IF NOT EXISTS idx_cars_barcode ON cars(barcode);
        CREATE INDEX IF NOT EXISTS idx_cars_code ON cars(toy_code);
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function addCar(car: NewCar) {
  const db = await getDb();
  const r = await db.runAsync(
    `INSERT INTO cars (name, series, year, color, toy_code, barcode, treasure_hunt, quantity, photo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      car.name.trim(),
      car.series ?? null,
      car.year ?? null,
      car.color ?? null,
      car.toy_code ? car.toy_code.trim().toUpperCase() : null,
      car.barcode ?? null,
      car.treasure_hunt,
      car.quantity ?? 1,
      car.photo ?? null,
    ]
  );
  return r.lastInsertRowId;
}

export async function findByBarcode(barcode: string) {
  const db = await getDb();
  return db.getAllAsync<Car>('SELECT * FROM cars WHERE barcode = ? ORDER BY name', [barcode]);
}

export async function findMatches(info: {
  name?: string | null;
  toy_code?: string | null;
}): Promise<Lookup> {
  const db = await getDb();
  if (info.toy_code) {
    const cars = await db.getAllAsync<Car>('SELECT * FROM cars WHERE toy_code = ?', [
      info.toy_code.trim().toUpperCase(),
    ]);
    if (cars.length) return { cars, by: 'code' };
  }
  if (info.name) {
    const cars = await db.getAllAsync<Car>('SELECT * FROM cars WHERE name LIKE ? ORDER BY name', [
      `%${info.name.trim()}%`,
    ]);
    if (cars.length) return { cars, by: 'name' };
  }
  return { cars: [], by: null };
}

export async function searchCars(q: string) {
  const db = await getDb();
  const term = q.trim();
  if (!term) return db.getAllAsync<Car>('SELECT * FROM cars ORDER BY created_at DESC');
  const like = `%${term}%`;
  return db.getAllAsync<Car>(
    `SELECT * FROM cars
     WHERE name LIKE ? OR series LIKE ? OR color LIKE ? OR toy_code LIKE ? OR CAST(year AS TEXT) LIKE ?
     ORDER BY name`,
    [like, like, like, like, like]
  );
}

export async function changeQuantity(id: number, delta: number) {
  const db = await getDb();
  await db.runAsync('UPDATE cars SET quantity = MAX(1, quantity + ?) WHERE id = ?', [delta, id]);
}

export async function deleteCar(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM cars WHERE id = ?', [id]);
}

export async function getStats() {
  const db = await getDb();
  const row = await db.getFirstAsync<{ models: number; total: number; hunts: number }>(
    `SELECT COUNT(*) AS models,
            COALESCE(SUM(quantity), 0) AS total,
            COALESCE(SUM(CASE WHEN treasure_hunt != 'none' THEN 1 ELSE 0 END), 0) AS hunts
     FROM cars`
  );
  return row ?? { models: 0, total: 0, hunts: 0 };
}
