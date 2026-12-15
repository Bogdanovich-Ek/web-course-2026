'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCategories, getTransaction, createTransaction, updateTransaction, } from '@/lib/api-client';
const EMPTY_FORM = { amount: '', category_id: '', date: '', comment: '' };
export default function AddForm({ editId }) {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [type, setType] = useState('expense');
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    useEffect(() => {
        getCategories()
            .then(setCategories)
            .catch((err) => setError(err.message));
        if (editId) {
            getTransaction(editId)
                .then((transaction) => {
                setType(transaction.type);
                setForm({
                    amount: String(transaction.amount),
                    category_id: String(transaction.category_id),
                    date: transaction.date,
                    comment: transaction.comment ?? '',
                });
            })
                .catch((err) => setError(err.message));
        }
    }, [editId]);
    const visibleCategories = categories.filter((category) => category.type === type);
    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };
    const handleTypeChange = (value) => {
        setType(value);
        setForm((prev) => ({ ...prev, category_id: '' }));
    };
    const validate = () => {
        const amount = Number(form.amount);
        if (!form.amount || Number.isNaN(amount) || amount <= 0) {
            return 'Сумма должна быть числом больше 0';
        }
        if (!form.category_id) {
            return 'Выберите категорию';
        }
        if (!form.date) {
            return 'Укажите дату';
        }
        return null;
    };
    const handleSubmit = async (event) => {
        event.preventDefault();
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }
        const data = {
            amount: Number(form.amount),
            category_id: Number(form.category_id),
            date: form.date,
            comment: form.comment.trim() || null,
        };
        setIsSaving(true);
        setError('');
        try {
            if (editId) {
                await updateTransaction(editId, data);
            }
            else {
                await createTransaction(data);
            }
            router.push('/');
        }
        catch (err) {
            setError(err.message);
            setIsSaving(false);
        }
    };
    return (<form className="transaction-form" onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}

      <label>
        Сумма
        <input type="number" step="0.01" min="0.01" value={form.amount} onChange={(event) => handleChange('amount', event.target.value)} placeholder="100.00"/>
      </label>

      <label>
        Тип
        <select value={type} onChange={(event) => handleTypeChange(event.target.value)}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </label>

      <label>
        Категория
        <select value={form.category_id} onChange={(event) => handleChange('category_id', event.target.value)}>
          <option value="">— выберите —</option>
          {visibleCategories.map((category) => (<option key={category.id} value={category.id}>
              {category.name}
            </option>))}
        </select>
      </label>

      <label>
        Дата
        <input type="date" value={form.date} onChange={(event) => handleChange('date', event.target.value)}/>
      </label>

      <label>
        Комментарий
        <input type="text" value={form.comment} onChange={(event) => handleChange('comment', event.target.value)} placeholder="необязательно"/>
      </label>

      <div className="transaction-form__buttons">
        <button type="submit" disabled={isSaving}>
          {editId ? 'Сохранить' : 'Добавить'}
        </button>
        <button type="button" className="secondary" onClick={() => router.push('/')}>
          Назад к списку
        </button>
      </div>
    </form>);
}
