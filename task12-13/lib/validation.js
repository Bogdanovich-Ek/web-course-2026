import { categoryExists } from './repository';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export function validateCategory(body) {
    const { name, type } = body ?? {};
    if (typeof name !== 'string' || !name.trim()) {
        return 'Поле "name" обязательно и должно быть непустой строкой';
    }
    if (type !== 'income' && type !== 'expense') {
        return 'Поле "type" должно быть "income" или "expense"';
    }
    return null;
}
export function validateTransaction(body) {
    const { amount, category_id, date, comment } = body ?? {};
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
        return 'Поле "amount" должно быть числом больше 0';
    }
    if (!Number.isInteger(category_id)) {
        return 'Поле "category_id" должно быть целым числом (id категории)';
    }
    if (!categoryExists(category_id)) {
        return `Категория с id=${category_id} не существует`;
    }
    if (typeof date !== 'string' || !DATE_RE.test(date) || Number.isNaN(Date.parse(date))) {
        return 'Поле "date" должно быть датой в формате YYYY-MM-DD';
    }
    if (comment !== undefined && comment !== null && typeof comment !== 'string') {
        return 'Поле "comment" должно быть строкой';
    }
    return null;
}
