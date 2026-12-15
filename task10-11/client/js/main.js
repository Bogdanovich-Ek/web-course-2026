import { getCategories, createCategory, getTransactions, createTransaction, updateTransaction, deleteTransaction, } from './api.js';
import { renderSummary, renderOperations, renderCategories, showError, hideError, } from './ui.js';
const FILTERS_STORAGE_KEY = 'zenmoney.filters';
const state = {
    categories: [],
    transactions: [],
    editingId: null,
};
const els = {
    error: document.querySelector('#error'),
    summary: document.querySelector('#summary'),
    operations: document.querySelector('#operations'),
    categories: document.querySelector('#categories'),
    filtersForm: document.querySelector('#filters-form'),
    filterType: document.querySelector('#filter-type'),
    filterCategory: document.querySelector('#filter-category'),
    filterFrom: document.querySelector('#filter-from'),
    filterTo: document.querySelector('#filter-to'),
    filtersReset: document.querySelector('#filters-reset'),
    transactionForm: document.querySelector('#transaction-form'),
    transactionFormTitle: document.querySelector('#transaction-form-title'),
    txAmount: document.querySelector('#tx-amount'),
    txType: document.querySelector('#tx-type'),
    txCategory: document.querySelector('#tx-category'),
    txDate: document.querySelector('#tx-date'),
    txComment: document.querySelector('#tx-comment'),
    txSubmit: document.querySelector('#tx-submit'),
    txCancel: document.querySelector('#tx-cancel'),
    categoryForm: document.querySelector('#category-form'),
    categoryName: document.querySelector('#category-name'),
    categoryType: document.querySelector('#category-type'),
};
function readFilters() {
    return {
        type: els.filterType.value,
        category_id: els.filterCategory.value,
        from: els.filterFrom.value,
        to: els.filterTo.value,
    };
}
function saveFilters(filters) {
    try {
        localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
    }
    catch {
    }
}
function restoreFilters() {
    try {
        const raw = localStorage.getItem(FILTERS_STORAGE_KEY);
        if (!raw)
            return;
        const filters = JSON.parse(raw);
        if (typeof filters === 'object' && filters !== null) {
            els.filterType.value = filters.type ?? '';
            els.filterCategory.value = filters.category_id ?? '';
            els.filterFrom.value = filters.from ?? '';
            els.filterTo.value = filters.to ?? '';
        }
    }
    catch {
    }
}
function computeSummary(transactions) {
    let income = 0;
    let expense = 0;
    for (const transaction of transactions) {
        if (transaction.type === 'income') {
            income += transaction.amount;
        }
        else {
            expense += transaction.amount;
        }
    }
    return { income, expense, balance: income - expense };
}
function fail(err) {
    showError(els.error, err.message);
}
async function refreshCategories() {
    try {
        state.categories = await getCategories();
        renderCategories([els.filterCategory], els.categories, state.categories);
        fillCategorySelect(els.txCategory.value);
    }
    catch (err) {
        fail(err);
    }
}
async function refreshTransactions() {
    try {
        const filters = readFilters();
        saveFilters(filters);
        state.transactions = await getTransactions(filters);
        renderOperations(els.operations, state.transactions, {
            onEdit: startEditing,
            onDelete: handleDelete,
        });
        renderSummary(els.summary, computeSummary(state.transactions));
        hideError(els.error);
    }
    catch (err) {
        fail(err);
    }
}
function fillCategorySelect(selectedId = '') {
    const type = els.txType.value;
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '— выберите —';
    els.txCategory.replaceChildren(placeholder);
    for (const category of state.categories.filter((c) => c.type === type)) {
        const option = document.createElement('option');
        option.value = String(category.id);
        option.textContent = category.name;
        els.txCategory.append(option);
    }
    els.txCategory.value = selectedId ? String(selectedId) : '';
}
function validateForm({ amount, category_id, date }) {
    if (!amount || Number.isNaN(amount) || amount <= 0) {
        return 'Сумма должна быть числом больше 0';
    }
    if (!category_id) {
        return 'Выберите категорию';
    }
    if (!date) {
        return 'Укажите дату';
    }
    return null;
}
function resetTransactionForm() {
    state.editingId = null;
    els.transactionForm.reset();
    fillCategorySelect();
    els.transactionFormTitle.textContent = 'Новая операция';
    els.txSubmit.textContent = 'Добавить';
    els.txCancel.hidden = true;
}
function startEditing(transaction) {
    state.editingId = transaction.id;
    els.txType.value = transaction.type;
    fillCategorySelect(transaction.category_id);
    els.txAmount.value = String(transaction.amount);
    els.txDate.value = transaction.date;
    els.txComment.value = transaction.comment ?? '';
    els.transactionFormTitle.textContent = `Редактирование операции №${transaction.id}`;
    els.txSubmit.textContent = 'Сохранить';
    els.txCancel.hidden = false;
    els.transactionForm.scrollIntoView({ behavior: 'smooth' });
}
async function handleTransactionSubmit(event) {
    event.preventDefault();
    const data = {
        amount: Number(els.txAmount.value),
        category_id: Number(els.txCategory.value),
        date: els.txDate.value,
        comment: els.txComment.value.trim() || null,
    };
    const validationError = validateForm(data);
    if (validationError) {
        fail(new Error(validationError));
        return;
    }
    try {
        if (state.editingId) {
            await updateTransaction(state.editingId, data);
        }
        else {
            await createTransaction(data);
        }
        resetTransactionForm();
        await refreshTransactions();
    }
    catch (err) {
        fail(err);
    }
}
async function handleDelete(id) {
    try {
        await deleteTransaction(id);
        if (state.editingId === id)
            resetTransactionForm();
        await refreshTransactions();
    }
    catch (err) {
        fail(err);
    }
}
async function handleCategorySubmit(event) {
    event.preventDefault();
    const name = els.categoryName.value.trim();
    const type = els.categoryType.value;
    if (!name) {
        fail(new Error('Введите название категории'));
        return;
    }
    try {
        await createCategory({ name, type });
        els.categoryForm.reset();
        await refreshCategories();
        await refreshTransactions();
    }
    catch (err) {
        fail(err);
    }
}
function handleFiltersSubmit(event) {
    event.preventDefault();
    refreshTransactions();
}
function handleFiltersReset() {
    els.filtersForm.reset();
    refreshTransactions();
}
els.filtersForm.addEventListener('submit', handleFiltersSubmit);
els.filtersReset.addEventListener('click', handleFiltersReset);
els.transactionForm.addEventListener('submit', handleTransactionSubmit);
els.txCancel.addEventListener('click', resetTransactionForm);
els.txType.addEventListener('change', () => fillCategorySelect());
els.categoryForm.addEventListener('submit', handleCategorySubmit);
restoreFilters();
fillCategorySelect();
refreshCategories();
refreshTransactions();
