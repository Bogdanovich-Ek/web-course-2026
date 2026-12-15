import { Injectable } from '@angular/core';
import { Todo, FilterId } from './todo.model';
@Injectable({ providedIn: 'root' })
export class TodoService {
    private todos: Todo[] = [];
    private nextId = 1;
    getTodos(filter: FilterId): Todo[] {
        if (filter === 'active') {
            return this.todos.filter((todo) => !todo.completed);
        }
        if (filter === 'done') {
            return this.todos.filter((todo) => todo.completed);
        }
        return [...this.todos];
    }
    countAll(): number {
        return this.todos.length;
    }
    countDone(): number {
        return this.todos.filter((todo) => todo.completed).length;
    }
    add(text: string, completed = false): void {
        const newTodo: Todo = {
            id: String(this.nextId++),
            text,
            completed,
            createdAt: Date.now(),
        };
        this.todos = [newTodo, ...this.todos];
    }
    toggle(id: string): void {
        this.todos = this.todos.map((todo) => todo.id === id ? { ...todo, completed: !todo.completed } : todo);
    }
    remove(id: string): void {
        this.todos = this.todos.filter((todo) => todo.id !== id);
    }
}
