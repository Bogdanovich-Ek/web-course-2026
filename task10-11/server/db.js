const path = require('path');
const Database = require('better-sqlite3');
const DB_PATH = path.join(__dirname, 'database.sqlite');
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
function initSchema() {
    db.exec(`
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
}
function seedCategories() {
    const { n } = db.prepare('SELECT COUNT(*) AS n FROM categories').get();
    if (n > 0)
        return;
    const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    insert.run('Еда', 'expense');
    insert.run('Транспорт', 'expense');
    insert.run('Зарплата', 'income');
    console.log('База создана, добавлены стартовые категории: Еда, Транспорт, Зарплата');
}
function initDb() {
    initSchema();
    seedCategories();
}
module.exports = { db, initDb };
