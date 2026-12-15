# task8-9 — Todo-list на React (Vite)

Todo-list из лабораторной №3, переписанный на React: компоненты `App` / `TodoForm` / `Filters` / `Stats` / `TodoList` / `TodoItem`,
фильтры и сортировки, сохранение в `localStorage` через `useEffect`, мемоизация (`useMemo` / `useCallback` / `memo`),
опционально — кнопка загрузки задач с jsonplaceholder (пункт 5 части 2).

Архитектура MVC, без глобальных переменных:
- `src/model/` — чистая логика данных: операции над задачами, реестры фильтров (`FILTERS`) и сортировок (`SORTS`), статистика, localStorage, API. Ни React, ни DOM.
- `src/view/` — компоненты: только отрисовка props и вызов колбэков.
- `src/controller/useTodoController.js` — состояние (`useState`), эффекты (`useEffect`), мемоизация, обработчики. Связывает модель и представление.

## Запуск

```bash
cd task8-9
npm install
npm run dev      # http://localhost:5173
```

## Как расширять

- Новый фильтр — одна запись в реестр `FILTERS` (`src/model/filter.js`), компоненты менять не нужно.
- Новая сортировка — одна запись в реестр `SORTS` (`src/model/sort.js`).
