export function newId() {
    return typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
export function createTodo(text, completed = false) {
    return {
        id: newId(),
        text,
        completed: Boolean(completed),
        createdAt: Date.now(),
    };
}
export function toggleTodo(todos, id) {
    return todos.map((todo) => todo.id === id ? { ...todo, completed: !todo.completed } : todo);
}
export function removeTodo(todos, id) {
    return todos.filter((todo) => todo.id !== id);
}
