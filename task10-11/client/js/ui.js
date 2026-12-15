function buildSummaryItem(label, value, modifier) {
    const item = document.createElement('div');
    item.className = `summary__item${modifier ? ` summary__item--${modifier}` : ''}`;
    const labelEl = document.createElement('span');
    labelEl.className = 'summary__label';
    labelEl.textContent = label;
    const valueEl = document.createElement('span');
    valueEl.className = 'summary__value';
    valueEl.textContent = `${value.toFixed(2)} ₽`;
    item.append(labelEl, valueEl);
    return item;
}
export function renderSummary(container, summary) {
    container.replaceChildren(buildSummaryItem('Доходы', summary.income, 'income'), buildSummaryItem('Расходы', summary.expense, 'expense'), buildSummaryItem('Баланс', summary.balance, summary.balance >= 0 ? 'income' : 'expense'));
}
function buildOperationItem(transaction, handlers) {
    const item = document.createElement('li');
    item.className = `operations__item operations__item--${transaction.type}`;
    const main = document.createElement('div');
    main.className = 'operations__main';
    const title = document.createElement('span');
    title.className = 'operations__text';
    const sign = transaction.type === 'income' ? '+' : '−';
    title.textContent = `${sign}${transaction.amount.toFixed(2)} ₽ — ${transaction.category_name}`;
    const meta = document.createElement('span');
    meta.className = 'operations__meta';
    meta.textContent = transaction.comment
        ? `${transaction.date} · ${transaction.comment}`
        : transaction.date;
    main.append(title, meta);
    const actions = document.createElement('div');
    actions.className = 'operations__actions';
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'operations__button';
    editButton.textContent = 'Изменить';
    editButton.addEventListener('click', () => handlers.onEdit(transaction));
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'operations__button operations__button--danger';
    deleteButton.textContent = 'Удалить';
    deleteButton.addEventListener('click', () => handlers.onDelete(transaction.id));
    actions.append(editButton, deleteButton);
    item.append(main, actions);
    return item;
}
export function renderOperations(container, transactions, handlers) {
    if (transactions.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'operations__empty';
        empty.textContent = 'Операций нет';
        container.replaceChildren(empty);
        return;
    }
    container.replaceChildren(...transactions.map((transaction) => buildOperationItem(transaction, handlers)));
}
export function renderCategories(categorySelects, categoriesListEl, categories) {
    for (const select of categorySelects) {
        const currentValue = select.value;
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = select.dataset.placeholder || '— выберите —';
        select.replaceChildren(placeholder);
        for (const category of categories) {
            const option = document.createElement('option');
            option.value = String(category.id);
            option.textContent = `${category.name} (${category.type === 'income' ? 'доход' : 'расход'})`;
            select.append(option);
        }
        if (currentValue)
            select.value = currentValue;
    }
    const items = categories.map((category) => {
        const item = document.createElement('li');
        item.className = 'categories__item';
        item.textContent = `${category.name} — ${category.type === 'income' ? 'доход' : 'расход'}`;
        return item;
    });
    categoriesListEl.replaceChildren(...items);
}
export function showError(container, message) {
    container.textContent = message;
    container.hidden = false;
}
export function hideError(container) {
    container.textContent = '';
    container.hidden = true;
}
