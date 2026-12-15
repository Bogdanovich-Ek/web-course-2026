const API_URL = 'https://jsonplaceholder.typicode.com/todos';
export async function fetchExternalTodos(limit = 10) {
    const response = await fetch(`${API_URL}?_limit=${limit}`);
    if (!response.ok) {
        throw new Error(`сервер вернул статус ${response.status}`);
    }
    return response.json();
}
