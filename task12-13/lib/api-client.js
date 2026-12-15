async function request(path, options = {}) {
    const response = await fetch(path, options);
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
    return request('/api/categories');
}
export function createCategory(data) {
    return request('/api/categories', jsonOptions('POST', data));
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
    return request(query ? `/api/transactions?${query}` : '/api/transactions');
}
export function getTransaction(id) {
    return request(`/api/transactions/${id}`);
}
export function createTransaction(data) {
    return request('/api/transactions', jsonOptions('POST', data));
}
export function updateTransaction(id, data) {
    return request(`/api/transactions/${id}`, jsonOptions('PUT', data));
}
export function deleteTransaction(id) {
    return request(`/api/transactions/${id}`, { method: 'DELETE' });
}
