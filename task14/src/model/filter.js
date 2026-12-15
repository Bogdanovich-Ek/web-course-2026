export const FILTERS = {
    all: {
        id: 'all',
        label: 'Все',
        predicate: () => true,
    },
    active: {
        id: 'active',
        label: 'Активные',
        predicate: (todo) => !todo.completed,
    },
    done: {
        id: 'done',
        label: 'Выполненные',
        predicate: (todo) => todo.completed,
    },
};
export function getFilter(id) {
    return FILTERS[id] ?? FILTERS.all;
}
export function applyFilter(todos, predicate) {
    return todos.filter(predicate);
}
