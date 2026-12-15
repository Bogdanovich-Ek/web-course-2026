const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');
const categoriesRouter = require('./routes/categories');
const transactionsRouter = require('./routes/transactions');
const PORT = 3001;
initDb();
const app = express();
app.use(cors());
app.use(express.json());
app.use('/categories', categoriesRouter);
app.use('/transactions', transactionsRouter);
app.use((req, res) => {
    res.status(404).json({ error: 'Неизвестный маршрут' });
});
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
    }
    console.error(err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});
app.listen(PORT, () => {
    console.log(`Zen-Money server запущен: http://localhost:${PORT}`);
});
