import { db } from './db';
const SELECT_WITH_CATEGORY = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;
export function getCategories() {
    return db.prepare('SELECT * FROM categories ORDER BY type, name').all();
}
export function categoryExists(id) {
    return !!db.prepare('SELECT id FROM categories WHERE id = ?').get(id);
}
export function createCategory({ name, type }) {
    const info = db
        .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
        .run(name, type);
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
}
export function getTransactions(filters = {}) {
    const conditions = [];
    const params = [];
    if (filters.category_id !== undefined) {
        conditions.push('t.category_id = ?');
        params.push(filters.category_id);
    }
    if (filters.type) {
        conditions.push('c.type = ?');
        params.push(filters.type);
    }
    if (filters.from) {
        conditions.push('t.date >= ?');
        params.push(filters.from);
    }
    if (filters.to) {
        conditions.push('t.date <= ?');
        params.push(filters.to);
    }
    let sql = SELECT_WITH_CATEGORY;
    if (conditions.length > 0) {
        sql += ` WHERE ${conditions.join(' AND ')}`;
    }
    sql += ' ORDER BY t.date DESC, t.id DESC';
    return db.prepare(sql).all(...params);
}
export function getTransactionById(id) {
    return db.prepare(`${SELECT_WITH_CATEGORY} WHERE t.id = ?`).get(id);
}
export function createTransaction({ amount, category_id, date, comment }) {
    const info = db
        .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
        .run(amount, category_id, date, comment ?? null);
    return getTransactionById(info.lastInsertRowid);
}
export function updateTransaction(id, { amount, category_id, date, comment }) {
    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?').run(amount, category_id, date, comment ?? null, id);
    return getTransactionById(id);
}
export function deleteTransaction(id) {
    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    return info.changes > 0;
}
export function getCategoryById(id) {
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
}
