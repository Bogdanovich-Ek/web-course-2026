const express = require('express');
const { db } = require('../db');
const router = express.Router();
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function validateBody(body) {
    const { amount, category_id, date, comment } = body ?? {};
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
        return 'Поле "amount" должно быть числом больше 0';
    }
    if (!Number.isInteger(category_id)) {
        return 'Поле "category_id" должно быть целым числом (id категории)';
    }
    const category = db
        .prepare('SELECT id FROM categories WHERE id = ?')
        .get(category_id);
    if (!category) {
        return `Категория с id=${category_id} не существует`;
    }
    if (typeof date !== 'string' || !DATE_RE.test(date) || Number.isNaN(Date.parse(date))) {
        return 'Поле "date" должно быть датой в формате YYYY-MM-DD';
    }
    if (comment !== undefined && comment !== null && typeof comment !== 'string') {
        return 'Поле "comment" должно быть строкой';
    }
    return null;
}
router.get('/', (req, res) => {
    try {
        const { category_id, type, from, to } = req.query;
        const conditions = [];
        const params = [];
        if (category_id !== undefined) {
            const id = Number(category_id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ error: 'Параметр "category_id" должен быть числом' });
            }
            conditions.push('t.category_id = ?');
            params.push(id);
        }
        if (type !== undefined) {
            if (type !== 'income' && type !== 'expense') {
                return res
                    .status(400)
                    .json({ error: 'Параметр "type" должен быть "income" или "expense"' });
            }
            conditions.push('c.type = ?');
            params.push(type);
        }
        if (from !== undefined) {
            if (!DATE_RE.test(from)) {
                return res.status(400).json({ error: 'Параметр "from" должен быть датой YYYY-MM-DD' });
            }
            conditions.push('t.date >= ?');
            params.push(from);
        }
        if (to !== undefined) {
            if (!DATE_RE.test(to)) {
                return res.status(400).json({ error: 'Параметр "to" должен быть датой YYYY-MM-DD' });
            }
            conditions.push('t.date <= ?');
            params.push(to);
        }
        let sql = `
      SELECT t.id, t.amount, t.category_id, t.date, t.comment,
             c.name AS category_name, c.type AS type
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
    `;
        if (conditions.length > 0) {
            sql += ` WHERE ${conditions.join(' AND ')}`;
        }
        sql += ' ORDER BY t.date DESC, t.id DESC';
        const transactions = db.prepare(sql).all(...params);
        res.json(transactions);
    }
    catch (err) {
        res.status(500).json({ error: `Внутренняя ошибка сервера: ${err.message}` });
    }
});
router.post('/', (req, res) => {
    try {
        const validationError = validateBody(req.body);
        if (validationError) {
            return res.status(400).json({ error: validationError });
        }
        const { amount, category_id, date, comment } = req.body;
        const info = db
            .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
            .run(amount, category_id, date, comment ?? null);
        const created = db
            .prepare(`SELECT t.id, t.amount, t.category_id, t.date, t.comment,
                c.name AS category_name, c.type AS type
         FROM transactions t JOIN categories c ON c.id = t.category_id
         WHERE t.id = ?`)
            .get(info.lastInsertRowid);
        res.status(201).json(created);
    }
    catch (err) {
        res.status(500).json({ error: `Внутренняя ошибка сервера: ${err.message}` });
    }
});
router.put('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res.status(400).json({ error: 'id должен быть числом' });
        }
        const existing = db.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ error: `Операция с id=${id} не найдена` });
        }
        const validationError = validateBody(req.body);
        if (validationError) {
            return res.status(400).json({ error: validationError });
        }
        const { amount, category_id, date, comment } = req.body;
        db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?').run(amount, category_id, date, comment ?? null, id);
        const updated = db
            .prepare(`SELECT t.id, t.amount, t.category_id, t.date, t.comment,
                c.name AS category_name, c.type AS type
         FROM transactions t JOIN categories c ON c.id = t.category_id
         WHERE t.id = ?`)
            .get(id);
        res.json(updated);
    }
    catch (err) {
        res.status(500).json({ error: `Внутренняя ошибка сервера: ${err.message}` });
    }
});
router.delete('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res.status(400).json({ error: 'id должен быть числом' });
        }
        const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
        if (info.changes === 0) {
            return res.status(404).json({ error: `Операция с id=${id} не найдена` });
        }
        res.json({ ok: true, id });
    }
    catch (err) {
        res.status(500).json({ error: `Внутренняя ошибка сервера: ${err.message}` });
    }
});
module.exports = router;
