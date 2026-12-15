'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getCategories, getTransactions, deleteTransaction } from '@/lib/api-client';
const EMPTY_FILTERS = { type: '', category_id: '', from: '', to: '' };
export default function TransactionsBoard() {
    const [categories, setCategories] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const loadTransactions = useCallback(async (currentFilters) => {
        setIsLoading(true);
        setError('');
        try {
            const data = await getTransactions(currentFilters);
            setTransactions(data);
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        loadTransactions(EMPTY_FILTERS);
        getCategories()
            .then(setCategories)
            .catch((err) => setError(err.message));
    }, [loadTransactions]);
    const summary = useMemo(() => {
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
    }, [transactions]);
    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({ ...prev, [field]: value }));
    };
    const handleApply = (event) => {
        event.preventDefault();
        loadTransactions(filters);
    };
    const handleReset = () => {
        setFilters(EMPTY_FILTERS);
        loadTransactions(EMPTY_FILTERS);
    };
    const handleDelete = async (id) => {
        try {
            await deleteTransaction(id);
            await loadTransactions(filters);
        }
        catch (err) {
            setError(err.message);
        }
    };
    return (<>
      <section className="card summary">
        <div className="summary__item">
          <span className="summary__label">Доходы</span>
          <span className="summary__value">{summary.income.toFixed(2)} ₽</span>
        </div>
        <div className="summary__item">
          <span className="summary__label">Расходы</span>
          <span className="summary__value">{summary.expense.toFixed(2)} ₽</span>
        </div>
        <div className="summary__item">
          <span className="summary__label">Баланс</span>
          <span className={`summary__value ${summary.balance >= 0 ? '' : 'summary__value--expense'}`}>
            {summary.balance.toFixed(2)} ₽
          </span>
        </div>
      </section>

      <section className="card">
        <h2>Фильтры (выполняются на сервере в SQL)</h2>
        <form className="filters-form" onSubmit={handleApply}>
          <label>
            Тип
            <select value={filters.type} onChange={(event) => handleFilterChange('type', event.target.value)}>
              <option value="">Все</option>
              <option value="income">Доходы</option>
              <option value="expense">Расходы</option>
            </select>
          </label>
          <label>
            Категория
            <select value={filters.category_id} onChange={(event) => handleFilterChange('category_id', event.target.value)}>
              <option value="">Все</option>
              {categories.map((category) => (<option key={category.id} value={category.id}>
                  {category.name}
                </option>))}
            </select>
          </label>
          <label>
            С даты
            <input type="date" value={filters.from} onChange={(event) => handleFilterChange('from', event.target.value)}/>
          </label>
          <label>
            По дату
            <input type="date" value={filters.to} onChange={(event) => handleFilterChange('to', event.target.value)}/>
          </label>
          <div className="transaction-form__buttons">
            <button type="submit">Применить</button>
            <button type="button" className="secondary" onClick={handleReset}>
              Сбросить
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Операции</h2>
        {error && <div className="error">{error}</div>}
        {isLoading ? (<p>Загрузка…</p>) : (<ul className="operations">
            {transactions.length === 0 ? (<li className="operations__empty">Операций нет</li>) : (transactions.map((transaction) => (<li key={transaction.id} className={`operations__item operations__item--${transaction.type}`}>
                  <div className="operations__main">
                    <Link href={`/transaction/${transaction.id}`} className="operations__text">
                      {transaction.type === 'income' ? '+' : '−'}
                      {transaction.amount.toFixed(2)} ₽ — {transaction.category_name}
                    </Link>
                    <span className="operations__meta">
                      {transaction.comment
                    ? `${transaction.date} · ${transaction.comment}`
                    : transaction.date}
                    </span>
                  </div>
                  <div className="operations__actions">
                    <Link className="button-link" href={`/add?id=${transaction.id}`}>
                      Изменить
                    </Link>
                    <button type="button" className="danger" onClick={() => handleDelete(transaction.id)}>
                      Удалить
                    </button>
                  </div>
                </li>)))}
          </ul>)}
      </section>
    </>);
}
