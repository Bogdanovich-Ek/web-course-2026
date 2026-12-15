# Zen-Money server (Express + SQLite)

Backend лабораторной №10–11: собственный REST API на Express с базой SQLite (better-sqlite3).

## Установка и запуск

```bash
cd task10-11/server
npm install
npm start          # или: node server.js
```

Сервер работает на **http://localhost:3001**. База `database.sqlite` создаётся автоматически
при первом запуске, вместе со стартовыми категориями («Еда», «Транспорт», «Зарплата»)
— файл в git не коммитится (см. `.gitignore`).

## Роуты

| Метод | Роут | Что делает |
|---|---|---|
| GET | `/categories` | все категории |
| POST | `/categories` | создать категорию (`name`, `type`) |
| GET | `/transactions` | операции; фильтры `?category_id=`, `?type=`, `?from=&to=` — в SQL `WHERE` |
| POST | `/transactions` | создать операцию (валидация: amount > 0, категория существует) |
| PUT | `/transactions/:id` | обновить операцию |
| DELETE | `/transactions/:id` | удалить операцию |

## Проверка без фронтенда (curl, реальный лог запуска)

Лог сгенерирован фактическим прогоном: `curl-test.log` в этой папке. Ниже — его содержимое:

```
=== GET /categories (стартовые категории) ===
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}]
--> status: 200

=== POST /categories {'name':'Книги','type':'expense'} ===
{"id":4,"name":"Книги","type":"expense"}
--> status: 201

=== POST /transactions {amount:250.5, category_id:1, date:2026-12-01, comment:Обед} ===
{"id":1,"amount":250.5,"category_id":1,"date":"2026-12-01","comment":"Обед","category_name":"Еда","type":"expense"}
--> status: 201

=== POST /transactions {amount:50000, category_id:3, date:2026-12-05, comment:Зарплата} ===
{"id":2,"amount":50000,"category_id":3,"date":"2026-12-05","comment":"Зарплата","category_name":"Зарплата","type":"income"}
--> status: 201

=== GET /transactions (все) ===
[{"id":2,"amount":50000,"category_id":3,"date":"2026-12-05","comment":"Зарплата","category_name":"Зарплата","type":"income"},{"id":1,"amount":250.5,"category_id":1,"date":"2026-12-01","comment":"Обед","category_name":"Еда","type":"expense"}]
--> status: 200

=== GET /transactions?type=expense&from=2026-01-01 (SQL-фильтр) ===
[{"id":1,"amount":250.5,"category_id":1,"date":"2026-12-01","comment":"Обед","category_name":"Еда","type":"expense"}]
--> status: 200

=== PUT /transactions/1 {amount:300, category_id:2, ...} ===
{"id":1,"amount":300,"category_id":2,"date":"2026-12-02","comment":"Исправлено","category_name":"Транспорт","type":"expense"}
--> status: 200

=== DELETE /transactions/1 ===
{"ok":true,"id":1}
--> status: 200

=== DELETE /transactions/999 (несуществующий -> 404) ===
{"error":"Операция с id=999 не найдена"}
--> status: 404

=== POST /transactions {amount:-5} (валидация -> 400) ===
{"error":"Поле \"amount\" должно быть числом больше 0"}
--> status: 400

=== POST /transactions {category_id:999} (нет категории -> 400) ===
{"error":"Категория с id=999 не существует"}
--> status: 400
```

## Структура (разбиение на слои)

- `server.js` — точка входа: middleware (`cors`, `express.json`), подключение роутов, 404 и центральный обработчик ошибок;
- `db.js` — слой данных: подключение к SQLite, схема, стартовые категории;
- `routes/categories.js`, `routes/transactions.js` — роуты (каждый в `try/catch`, ошибки → `500 {error}`, неизвестный id → `404`, невалидные данные → `400 {error}`).
