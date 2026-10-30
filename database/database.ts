import { File, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';

import { PricingConfig, VehicleType } from '@/lib/pricing';

const db = SQLite.openDatabaseSync('parkcar.db');

export type PaymentMethod = 'cash' | 'card' | 'pix';
export type Role = 'admin' | 'operator';

export interface Operator {
  registration: string;
  name: string;
  role: Role;
  active: number;
  pin_hash: string | null;
  photo: string | null;
}

export interface Entry {
  id: number;
  plate: string;
  vehicle_type: VehicleType;
  entry_time: string; // HH:MM local, só para exibição
  exit_time: string | null; // HH:MM:SS local, só para exibição
  entry_at: string; // ISO UTC
  exit_at: string | null; // ISO UTC
  payment_method: PaymentMethod;
  amount: number | null;
  user_name: string;
  user_registration: string;
  created_at: string;
}

export interface Config extends PricingConfig {
  total_spots: number;
}

export interface CashClosing {
  id: number;
  closed_at: string; // ISO UTC
  period_start: string; // ISO UTC
  operator_name: string;
  operator_registration: string;
  cash_total: number;
  card_total: number;
  pix_total: number;
  total: number;
  vehicles: number;
  forced_by: string | null; // nome do administrador que fechou no lugar do operador
}

export interface PaymentBreakdown {
  cash: { count: number; total: number };
  card: { count: number; total: number };
  pix: { count: number; total: number };
  count: number;
  total: number;
}

export interface Stats {
  total_vehicles: number;
  total_revenue: number;
  avg_ticket: number;
}

const SCHEMA_VERSION = 3;

export const initDatabase = () => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plate TEXT NOT NULL,
      entry_time TEXT NOT NULL,
      exit_time TEXT,
      payment_method TEXT NOT NULL,
      amount REAL,
      user_name TEXT,
      user_registration TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      pricing_mode TEXT DEFAULT 'hour',
      car_hour_price REAL DEFAULT 5.00,
      moto_hour_price REAL DEFAULT 3.00,
      truck_hour_price REAL DEFAULT 10.00,
      car_period_price REAL DEFAULT 15.00,
      moto_period_price REAL DEFAULT 10.00,
      truck_period_price REAL DEFAULT 25.00
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS operators (
      registration TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      photo TEXT
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS cash_closings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      closed_at TEXT NOT NULL,
      period_start TEXT NOT NULL,
      operator_name TEXT NOT NULL,
      operator_registration TEXT NOT NULL,
      cash_total REAL NOT NULL,
      card_total REAL NOT NULL,
      pix_total REAL NOT NULL,
      total REAL NOT NULL,
      vehicles INTEGER NOT NULL
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  migrate();

  const existingConfig = db.getFirstSync('SELECT * FROM config WHERE id = 1');
  if (!existingConfig) {
    db.runSync('INSERT INTO config (id) VALUES (1)');
  }
};

const migrate = () => {
  const row = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version < 1) {
    db.withTransactionSync(() => {
      db.execSync(`
        ALTER TABLE entries ADD COLUMN vehicle_type TEXT NOT NULL DEFAULT 'car';
        ALTER TABLE entries ADD COLUMN entry_at TEXT;
        ALTER TABLE entries ADD COLUMN exit_at TEXT;
        ALTER TABLE config ADD COLUMN total_spots INTEGER NOT NULL DEFAULT 100;
        ALTER TABLE config ADD COLUMN period_hours REAL NOT NULL DEFAULT 6;
        ALTER TABLE config ADD COLUMN extra_hour_price REAL NOT NULL DEFAULT 1.00;
        -- created_at é UTC; é a melhor aproximação para registros antigos
        UPDATE entries SET entry_at = REPLACE(created_at, ' ', 'T') || '.000Z';
        UPDATE entries SET exit_at = entry_at WHERE exit_time IS NOT NULL;
        CREATE INDEX IF NOT EXISTS idx_entries_entry_at ON entries(entry_at);
        CREATE INDEX IF NOT EXISTS idx_entries_exit_at ON entries(exit_at);
      `);
    });
  }

  if (version < 2) {
    db.withTransactionSync(() => {
      db.execSync(`
        ALTER TABLE operators ADD COLUMN role TEXT NOT NULL DEFAULT 'operator';
        ALTER TABLE operators ADD COLUMN pin_hash TEXT;
        ALTER TABLE operators ADD COLUMN active INTEGER NOT NULL DEFAULT 1;
        ALTER TABLE entries ADD COLUMN closed_by TEXT;
      `);
    });
  }

  if (version < 3) {
    db.execSync('ALTER TABLE cash_closings ADD COLUMN forced_by TEXT');
  }

  db.execSync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
};

const pad = (n: number) => String(n).padStart(2, '0');

// A forma de pagamento real é definida ao finalizar; 'cash' é só o valor inicial da coluna
export const insertEntry = (
  plate: string,
  vehicleType: VehicleType,
  userName: string,
  userRegistration: string,
  entryAt: Date = new Date()
) => {
  const result = db.runSync(
    `INSERT INTO entries
      (plate, vehicle_type, entry_time, entry_at, payment_method, user_name, user_registration)
     VALUES (?, ?, ?, ?, 'cash', ?, ?)`,
    [
      plate,
      vehicleType,
      `${pad(entryAt.getHours())}:${pad(entryAt.getMinutes())}`,
      entryAt.toISOString(),
      userName,
      userRegistration,
    ]
  );
  return result.lastInsertRowId;
};

export const closeEntry = (
  id: number,
  exitAt: Date,
  amount: number,
  paymentMethod: PaymentMethod,
  closedBy: string
) => {
  db.runSync(
    'UPDATE entries SET exit_time = ?, exit_at = ?, amount = ?, payment_method = ?, closed_by = ? WHERE id = ?',
    [
      `${pad(exitAt.getHours())}:${pad(exitAt.getMinutes())}:${pad(exitAt.getSeconds())}`,
      exitAt.toISOString(),
      amount,
      paymentMethod,
      closedBy,
      id,
    ]
  );
};

export const getAllEntries = () =>
  db.getAllSync<Entry>('SELECT * FROM entries ORDER BY entry_at DESC');

export const getEntriesWithoutExit = () =>
  db.getAllSync<Entry>('SELECT * FROM entries WHERE exit_at IS NULL ORDER BY entry_at DESC');

export const getOccupiedCount = () =>
  db.getFirstSync<{ n: number }>('SELECT COUNT(*) AS n FROM entries WHERE exit_at IS NULL')?.n ?? 0;

export const hasPendingPlate = (plate: string) =>
  !!db.getFirstSync('SELECT 1 FROM entries WHERE plate = ? AND exit_at IS NULL', [plate]);

/** Intervalo [startIso, endIso): veículos pela data de entrada, receita pela data de saída. */
export const getStats = (startIso: string, endIso: string): Stats => {
  const vehicles = db.getFirstSync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM entries WHERE entry_at >= ? AND entry_at < ?',
    [startIso, endIso]
  );
  const revenue = db.getFirstSync<{ total: number | null; avg: number | null }>(
    'SELECT SUM(amount) AS total, AVG(amount) AS avg FROM entries WHERE exit_at >= ? AND exit_at < ?',
    [startIso, endIso]
  );
  return {
    total_vehicles: vehicles?.n ?? 0,
    total_revenue: revenue?.total ?? 0,
    avg_ticket: revenue?.avg ?? 0,
  };
};

/** Pagamentos por forma de pagamento com saída em [startIso, endIso). */
export const getPaymentBreakdown = (
  startIso: string,
  endIso: string,
  closedBy: string
): PaymentBreakdown => {
  const rows = db.getAllSync<{ payment_method: PaymentMethod; count: number; total: number | null }>(
    `SELECT payment_method, COUNT(*) AS count, SUM(amount) AS total
     FROM entries WHERE exit_at >= ? AND exit_at < ? AND closed_by = ? GROUP BY payment_method`,
    [startIso, endIso, closedBy]
  );
  const result: PaymentBreakdown = {
    cash: { count: 0, total: 0 },
    card: { count: 0, total: 0 },
    pix: { count: 0, total: 0 },
    count: 0,
    total: 0,
  };
  for (const row of rows) {
    if (row.payment_method in result) {
      result[row.payment_method] = { count: row.count, total: row.total ?? 0 };
    }
    result.count += row.count;
    result.total += row.total ?? 0;
  }
  return result;
};

export const getLastClosing = (registration: string) =>
  db.getFirstSync<CashClosing>(
    'SELECT * FROM cash_closings WHERE operator_registration = ? ORDER BY closed_at DESC LIMIT 1',
    [registration]
  );

export const listClosings = (registration: string, limit = 5) =>
  db.getAllSync<CashClosing>(
    'SELECT * FROM cash_closings WHERE operator_registration = ? ORDER BY closed_at DESC LIMIT ?',
    [registration, limit]
  );

export const insertClosing = (
  closedAt: Date,
  periodStart: Date,
  operatorName: string,
  operatorRegistration: string,
  breakdown: PaymentBreakdown,
  forcedBy: string | null = null
) => {
  db.runSync(
    `INSERT INTO cash_closings
      (closed_at, period_start, operator_name, operator_registration,
       cash_total, card_total, pix_total, total, vehicles, forced_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      closedAt.toISOString(),
      periodStart.toISOString(),
      operatorName,
      operatorRegistration,
      breakdown.cash.total,
      breakdown.card.total,
      breakdown.pix.total,
      breakdown.total,
      breakdown.count,
      forcedBy,
    ]
  );
};

/** Fechamentos em [startIso, endIso), opcionalmente de um só operador. */
export const listClosingsBetween = (startIso: string, endIso: string, registration: string | null) =>
  db.getAllSync<CashClosing>(
    `SELECT * FROM cash_closings
     WHERE closed_at >= ? AND closed_at < ? AND (? IS NULL OR operator_registration = ?)
     ORDER BY closed_at DESC LIMIT 300`,
    [startIso, endIso, registration, registration]
  );

export const deleteEntry = (id: number) => {
  db.runSync('DELETE FROM entries WHERE id = ?', [id]);
};

export const clearAllEntries = () => {
  db.runSync('DELETE FROM entries');
};

export const getOperator = (registration: string) =>
  db.getFirstSync<Operator>('SELECT * FROM operators WHERE registration = ?', [registration]);

export const listOperators = () =>
  db.getAllSync<Omit<Operator, 'pin_hash' | 'photo'>>(
    'SELECT registration, name, role, active FROM operators WHERE pin_hash IS NOT NULL ORDER BY role, name'
  );

export const countActiveAdmins = () =>
  db.getFirstSync<{ n: number }>(
    "SELECT COUNT(*) AS n FROM operators WHERE role = 'admin' AND active = 1 AND pin_hash IS NOT NULL"
  )?.n ?? 0;

/** Cria o operador ou, se a matrícula só tinha foto (sem senha), completa o cadastro. */
export const createOperator = (registration: string, name: string, role: Role, pinHash: string) => {
  db.runSync(
    `INSERT INTO operators (registration, name, role, pin_hash, active) VALUES (?, ?, ?, ?, 1)
     ON CONFLICT(registration) DO UPDATE SET
       name = excluded.name, role = excluded.role, pin_hash = excluded.pin_hash, active = 1`,
    [registration, name, role, pinHash]
  );
};

export const setOperatorActive = (registration: string, active: boolean) => {
  db.runSync('UPDATE operators SET active = ? WHERE registration = ?', [active ? 1 : 0, registration]);
};

export const setOperatorPassword = (registration: string, pinHash: string) => {
  db.runSync('UPDATE operators SET pin_hash = ? WHERE registration = ?', [pinHash, registration]);
};

export const updateOperatorPhoto = (registration: string, photo: string | null) => {
  db.runSync('UPDATE operators SET photo = ? WHERE registration = ?', [photo, registration]);
};

export const getSetting = (key: string) =>
  db.getFirstSync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key])?.value ?? null;

export const setSetting = (key: string, value: string) => {
  db.runSync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value]
  );
};

/** Apaga todos os acessos e o código de emergência (entradas e caixas são mantidas). */
export const resetOperators = () => {
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM operators');
    db.runSync('DELETE FROM settings WHERE key = ?', ['recovery_code_hash']);
  });
};

export const RECOVERY_KEY = 'recovery_code_hash';

export const getConfig = () => db.getFirstSync<Config>('SELECT * FROM config WHERE id = 1');

export const updateConfig = (config: Config) => {
  db.runSync(
    `UPDATE config SET
      pricing_mode = ?,
      car_hour_price = ?,
      moto_hour_price = ?,
      truck_hour_price = ?,
      car_period_price = ?,
      moto_period_price = ?,
      truck_period_price = ?,
      total_spots = ?,
      period_hours = ?,
      extra_hour_price = ?
    WHERE id = 1`,
    [
      config.pricing_mode,
      config.car_hour_price,
      config.moto_hour_price,
      config.truck_hour_price,
      config.car_period_price,
      config.moto_period_price,
      config.truck_period_price,
      config.total_spots,
      config.period_hours,
      config.extra_hour_price,
    ]
  );
};

/** Copia o banco (já consolidado) para a pasta de cache e devolve o caminho do arquivo. */
export const exportDatabaseFile = () => {
  db.execSync('PRAGMA wal_checkpoint(TRUNCATE)');
  const source = new File(db.databasePath);
  const target = new File(Paths.cache, 'parkcar-backup.db');
  if (target.exists) target.delete();
  source.copy(target);
  return target.uri;
};

export default db;
