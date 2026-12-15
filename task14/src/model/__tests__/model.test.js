import { describe, it, expect } from 'vitest';
import { createTodo, toggleTodo, removeTodo } from '../todo.js';
import { getFilter, applyFilter } from '../filter.js';
import { getSort, applySort } from '../sort.js';
import { computeStats } from '../stats.js';
import { loadTodos, saveTodos } from '../storage.js';
describe('модель задач (todo.js)', () => {
    it('createTodo создаёт задачу: уникальный id, текст, completed, createdAt', () => {
        const a = createTodo('Купить хлеб');
        const b = createTodo('Купить молоко', true);
        expect(a.text).toBe('Купить хлеб');
        expect(a.completed).toBe(false);
        expect(typeof a.createdAt).toBe('number');
        expect(b.completed).toBe(true);
        expect(a.id).toBeTruthy();
        expect(a.id).not.toBe(b.id);
    });
    it('toggleTodo меняет completed только у выбранной задачи, исходный массив не мутируется', () => {
        const original = [createTodo('A'), createTodo('B', true)];
        const snapshot = original.map((todo) => ({ ...todo }));
        const updated = toggleTodo(original, original[0].id);
        expect(updated[0].completed).toBe(true);
        expect(updated[1].completed).toBe(true);
        expect(updated).not.toBe(original);
        expect(original.map((todo) => ({ ...todo }))).toEqual(snapshot);
    });
    it('removeTodo удаляет задачу по id, остальные остаются на месте', () => {
        const todos = [createTodo('A'), createTodo('B'), createTodo('C')];
        const rest = removeTodo(todos, todos[1].id);
        expect(rest.map((todo) => todo.text)).toEqual(['A', 'C']);
        expect(todos.length).toBe(3);
    });
});
describe('модель фильтров (filter.js)', () => {
    it('фильтры «Активные» и «Выполненные» отбирают нужные задачи', () => {
        const todos = [createTodo('A'), createTodo('B', true), createTodo('C')];
        expect(applyFilter(todos, getFilter('active').predicate).map((t) => t.text)).toEqual(['A', 'C']);
        expect(applyFilter(todos, getFilter('done').predicate).map((t) => t.text)).toEqual(['B']);
        expect(applyFilter(todos, getFilter('all').predicate).length).toBe(3);
    });
    it('на пустом списке фильтр возвращает пустой массив (нет совпадений)', () => {
        expect(applyFilter([], getFilter('active').predicate)).toEqual([]);
    });
    it('неизвестный id фильтра безопасно заменяется на «Все» (некорректный ввод)', () => {
        expect(getFilter('несуществующий-фильтр').id).toBe('all');
    });
});
describe('модель сортировок (sort.js)', () => {
    it('applySort НЕ мутирует исходный массив — требование лабораторной', () => {
        const a = { ...createTodo('Старая'), createdAt: 100 };
        const b = { ...createTodo('Новая'), createdAt: 300 };
        const original = [a, b];
        const sorted = applySort(original, getSort('dateNew').compare);
        expect(sorted.map((t) => t.text)).toEqual(['Новая', 'Старая']);
        expect(original[0].text).toBe('Старая');
        expect(sorted).not.toBe(original);
    });
    it('алфавитные сортировки А→Я и Я→А работают с русскими названиями', () => {
        const items = [createTodo('Яблоко'), createTodo('Арбуз'), createTodo('Банан')];
        const asc = applySort(items, getSort('alphaAsc').compare).map((t) => t.text);
        const desc = applySort(items, getSort('alphaDesc').compare).map((t) => t.text);
        expect(asc).toEqual(['Арбуз', 'Банан', 'Яблоко']);
        expect(desc).toEqual(['Яблоко', 'Банан', 'Арбуз']);
    });
});
describe('статистика и хранилище (stats.js, storage.js)', () => {
    it('computeStats считает «всего / осталось / выполнено»', () => {
        const todos = [createTodo('A'), createTodo('B', true), createTodo('C', true)];
        expect(computeStats(todos)).toEqual({ total: 3, active: 1, completed: 2 });
    });
    it('saveTodos + loadTodos сохраняют и восстанавливают список', () => {
        const todos = [createTodo('Проверить localStorage', true)];
        saveTodos(todos);
        expect(loadTodos()).toEqual(todos);
    });
    it('loadTodos при повреждённых данных возвращает [] вместо падения (некорректный ввод)', () => {
        saveTodos([createTodo('tmp')]);
        localStorage.setItem('task14.todos', 'это не json');
        expect(loadTodos()).toEqual([]);
    });
});
