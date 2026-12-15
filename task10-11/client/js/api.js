const BASE_URL = 'http://localhost:3001';
async function request(path, options = {}) {
    const response = await fetch(`${BASE_URL}${path}`, options);
    let body = null;
    try {
        body = await response.json();
    }
    catch {
    }
    if (!response.ok) {
        throw new Error(body?.error || `Ошибка сервера: ${response.status}`);
    }
    return body;
}
function jsonOptions(method, data) {
    return {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    };
}
export function getCategories() {
    return request('/categories');
}
export function createCategory(data) {
    return request('/categories', jsonOptions('POST', data));
}
export function getTransactions(filters = {}) {
    const params = new URLSearchParams();
    if (filters.type)
        params.set('type', filters.type);
    if (filters.category_id)
        params.set('category_id', String(filters.category_id));
    if (filters.from)
        params.set('from', filters.from);
    if (filters.to)
        params.set('to', filters.to);
    const query = params.toString();
    return request(query ? `/transactions?${query}` : '/transactions');
}
export function createTransaction(data) {
    return request('/transactions', jsonOptions('POST', data));
}
export function updateTransaction(id, data) {
    return request(`/transactions/${id}`, jsonOptions('PUT', data));
}
export function deleteTransaction(id) {
    return request(`/transactions/${id}`, { method: 'DELETE' });
}
