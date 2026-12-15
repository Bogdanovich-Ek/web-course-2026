import { useState } from 'react';
export function TodoForm({ onAdd, error, isLoading }) {
    const [text, setText] = useState('');
    const [newCompleted, setNewCompleted] = useState(false);
    const handleSubmit = (event) => {
        event.preventDefault();
        const isAdded = onAdd(text, newCompleted);
        if (isAdded) {
            setText('');
        }
    };
    return (<form className="todo-form" onSubmit={handleSubmit}>
      <div className="todo-form__row">
        <input className="todo-form__input" type="text" placeholder="Что нужно сделать?" value={text} onChange={(event) => setText(event.target.value)}/>
        <select className="todo-form__select" value={newCompleted ? 'done' : 'active'} onChange={(event) => setNewCompleted(event.target.value === 'done')} aria-label="Статус новой задачи">
          <option value="active">Невыполненная</option>
          <option value="done">Выполненная</option>
        </select>
        <button className="todo-form__submit" type="submit" disabled={isLoading}>
          Добавить
        </button>
      </div>
      {error && <p className="todo-form__error">{error}</p>}
    </form>);
}
