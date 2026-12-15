const STORAGE_KEY = 'task8-9.todos';
export function loadTodos() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch (error) {
        console.error('Не удалось прочитать задачи из localStorage:', error);
        return [];
    }
}
export function saveTodos(todos) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
    catch (error) {
        console.error('Не удалось сохранить задачи в localStorage:', error);
    }
}
