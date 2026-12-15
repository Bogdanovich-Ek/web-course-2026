import { useCallback, useEffect, useMemo, useState } from 'react';
import { createTodo, toggleTodo, removeTodo, newId } from '../model/todo.js';
import { FILTERS, getFilter, applyFilter } from '../model/filter.js';
import { SORTS, getSort, applySort } from '../model/sort.js';
import { computeStats } from '../model/stats.js';
import { loadTodos, saveTodos } from '../model/storage.js';
import { fetchExternalTodos } from '../model/api.js';
const DEFAULT_FILTER_ID = 'all';
const DEFAULT_SORT_ID = 'dateNew';
const MAX_TEXT_LENGTH = 200;
const FILTER_OPTIONS = Object.values(FILTERS);
const SORT_OPTIONS = Object.values(SORTS);
export function useTodoController() {
    const [todos, setTodos] = useState(loadTodos);
    const [filterId, setFilterId] = useState(DEFAULT_FILTER_ID);
    const [sortId, setSortId] = useState(DEFAULT_SORT_ID);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    useEffect(() => {
        saveTodos(todos);
    }, [todos]);
    const addTodo = useCallback((text, completed) => {
        const trimmed = text.trim();
        if (!trimmed) {
            setError('Введите текст задачи');
            return false;
        }
        if (trimmed.length > MAX_TEXT_LENGTH) {
            setError(`Текст задачи не должен превышать ${MAX_TEXT_LENGTH} символов`);
            return false;
        }
        setTodos((prev) => [createTodo(trimmed, completed), ...prev]);
        setError('');
        return true;
    }, []);
    const toggleTodoById = useCallback((id) => {
        setTodos((prev) => toggleTodo(prev, id));
    }, []);
    const deleteTodoById = useCallback((id) => {
        setTodos((prev) => removeTodo(prev, id));
    }, []);
    const loadFromApi = useCallback(async () => {
        setIsLoading(true);
        setError('');
        try {
            const data = await fetchExternalTodos();
            const imported = data.map((item) => ({
                id: newId(),
                text: item.title,
                completed: item.completed,
                createdAt: Date.now(),
            }));
            setTodos((prev) => [...imported, ...prev]);
        }
        catch (err) {
            setError(`Не удалось загрузить задачи с сервера: ${err.message}`);
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    const visibleTodos = useMemo(() => applySort(applyFilter(todos, getFilter(filterId).predicate), getSort(sortId).compare), [todos, filterId, sortId]);
    const stats = useMemo(() => computeStats(todos), [todos]);
    return {
        visibleTodos,
        stats,
        filterId,
        sortId,
        filterOptions: FILTER_OPTIONS,
        sortOptions: SORT_OPTIONS,
        error,
        isLoading,
        addTodo,
        toggleTodoById,
        deleteTodoById,
        loadFromApi,
        setFilterId,
        setSortId,
    };
}
