import path from 'node:path';
import Database from 'better-sqlite3';
const globalForDb = globalThis;
function initDatabase() {
    const database = new Database(path.join(process.cwd(), 'zen-money.sqlite'));
    database.pragma('journal_mode = WAL');
    database.pragma('foreign_keys = ON');
    database.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);
    const { n } = database.prepare('SELECT COUNT(*) AS n FROM categories').get();
    if (n === 0) {
        const insert = database.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
        insert.run('Еда', 'expense');
        insert.run('Транспорт', 'expense');
        insert.run('Зарплата', 'income');
        console.log('База создана, добавлены стартовые категории');
    }
    return database;
}
export const db = globalForDb.__zenMoneyDb ?? initDatabase();
if (!globalForDb.__zenMoneyDb) {
    globalForDb.__zenMoneyDb = db;
}
