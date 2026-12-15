import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { TodoForm } from '../TodoForm.jsx';
import { TodoItem } from '../TodoItem.jsx';
import { TodoList } from '../TodoList.jsx';
afterEach(cleanup);
describe('TodoForm', () => {
    it('рендерится и содержит поле ввода и кнопку «Добавить»', () => {
        render(<TodoForm onAdd={() => { }} error="" isLoading={false}/>);
        expect(screen.getByPlaceholderText('Что нужно сделать?')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument();
    });
    it('при вводе текста и отправке формы вызывает onAdd с текстом и false', () => {
        const onAdd = vi.fn().mockReturnValue(true);
        render(<TodoForm onAdd={onAdd} error="" isLoading={false}/>);
        fireEvent.change(screen.getByPlaceholderText('Что нужно сделать?'), {
            target: { value: 'Купить хлеб' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));
        expect(onAdd).toHaveBeenCalledTimes(1);
        expect(onAdd).toHaveBeenCalledWith('Купить хлеб', false);
    });
    it('показывает сообщение об ошибке, переданное через props', () => {
        render(<TodoForm onAdd={() => { }} error="Введите текст задачи" isLoading={false}/>);
        expect(screen.getByText('Введите текст задачи')).toBeInTheDocument();
    });
});
describe('TodoItem', () => {
    it('при клике на «Удалить» вызывает onDelete с правильным id', () => {
        const onDelete = vi.fn();
        const todo = { id: 'abc-123', text: 'Сделать лабу', completed: false };
        render(<TodoItem todo={todo} onToggle={() => { }} onDelete={onDelete}/>);
        fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));
        expect(onDelete).toHaveBeenCalledTimes(1);
        expect(onDelete).toHaveBeenCalledWith('abc-123');
    });
    it('клик по чекбоксу вызывает onToggle с id задачи', () => {
        const onToggle = vi.fn();
        const todo = { id: 'x1', text: 'Задача', completed: false };
        render(<TodoItem todo={todo} onToggle={onToggle} onDelete={() => { }}/>);
        fireEvent.click(screen.getByRole('checkbox'));
        expect(onToggle).toHaveBeenCalledWith('x1');
    });
});
describe('TodoList', () => {
    it('для пустого списка показывает «Задач нет», для непустого — рендерит пункты', () => {
        const { rerender } = render(<TodoList todos={[]} onToggle={() => { }} onDelete={() => { }}/>);
        expect(screen.getByText('Задач нет')).toBeInTheDocument();
        const todos = [
            { id: '1', text: 'Первая', completed: false },
            { id: '2', text: 'Вторая', completed: true },
        ];
        rerender(<TodoList todos={todos} onToggle={() => { }} onDelete={() => { }}/>);
        expect(screen.getByText('Первая')).toBeInTheDocument();
        expect(screen.getByText('Вторая')).toBeInTheDocument();
        expect(screen.queryByText('Задач нет')).not.toBeInTheDocument();
    });
});
