'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getTransaction } from '@/lib/api-client';
export default function TransactionDetails({ id }) {
    const [transaction, setTransaction] = useState(null);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        getTransaction(id)
            .then(setTransaction)
            .catch((err) => setError(err.message))
            .finally(() => setIsLoading(false));
    }, [id]);
    if (isLoading) {
        return <p>Загрузка…</p>;
    }
    if (error) {
        return (<div>
        <div className="error">{error}</div>
        <Link href="/">← К списку операций</Link>
      </div>);
    }
    return (<div>
      <div className="details__row">
        <span className="details__label">Сумма</span>
        <span className={`details__value details__value--${transaction.type}`}>
          {transaction.type === 'income' ? '+' : '−'}
          {transaction.amount.toFixed(2)} ₽
        </span>
      </div>
      <div className="details__row">
        <span className="details__label">Тип</span>
        <span className="details__value">
          {transaction.type === 'income' ? 'Доход' : 'Расход'}
        </span>
      </div>
      <div className="details__row">
        <span className="details__label">Категория</span>
        <span className="details__value">{transaction.category_name}</span>
      </div>
      <div className="details__row">
        <span className="details__label">Дата</span>
        <span className="details__value">{transaction.date}</span>
      </div>
      <div className="details__row">
        <span className="details__label">Комментарий</span>
        <span className="details__value">{transaction.comment || '—'}</span>
      </div>
      <p style={{ marginTop: 16 }}>
        <Link href={`/add?id=${transaction.id}`}>Изменить операцию</Link>
        {' · '}
        <Link href="/">← К списку операций</Link>
      </p>
    </div>);
}
