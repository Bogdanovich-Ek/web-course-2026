const express = require('express');
const { db } = require('../db');
const router = express.Router();
router.get('/', (req, res) => {
    try {
        const categories = db
            .prepare('SELECT * FROM categories ORDER BY type, name')
            .all();
        res.json(categories);
    }
    catch (err) {
        res.status(500).json({ error: `Внутренняя ошибка сервера: ${err.message}` });
    }
});
router.get('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            return res.status(400).json({ error: 'id должен быть числом' });
        }
        const category = db
            .prepare('SELECT * FROM categories WHERE id = ?')
            .get(id);
        if (!category) {
            return res.status(404).json({ error: `Категория с id=${id} не найдена` });
        }
        res.json(category);
    }
    catch (err) {
        res.status(500).json({ error: `Внутренняя ошибка сервера: ${err.message}` });
    }
});
router.post('/', (req, res) => {
    try {
        const { name, type } = req.body ?? {};
        if (typeof name !== 'string' || !name.trim()) {
            return res
                .status(400)
                .json({ error: 'Поле "name" обязательно и должно быть непустой строкой' });
        }
        if (type !== 'income' && type !== 'expense') {
            return res
                .status(400)
                .json({ error: 'Поле "type" должно быть "income" или "expense"' });
        }
        const exists = db
            .prepare('SELECT id FROM categories WHERE lower(name) = lower(?)')
            .get(name.trim());
        if (exists) {
            return res
                .status(400)
                .json({ error: 'Категория с таким названием уже существует' });
        }
        const info = db
            .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
            .run(name.trim(), type);
        const created = db
            .prepare('SELECT * FROM categories WHERE id = ?')
            .get(info.lastInsertRowid);
        res.status(201).json(created);
    }
    catch (err) {
        res.status(500).json({ error: `Внутренняя ошибка сервера: ${err.message}` });
    }
});
module.exports = router;
