import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from './todo.service';
import { Todo, FilterId } from './todo.model';
import { ImageCardComponent } from './image-card/image-card.component';
interface FilterOption {
    id: FilterId;
    label: string;
}
@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, FormsModule, ImageCardComponent],
    templateUrl: './app.component.html',
    styleUrl: './app.component.css',
})
export class AppComponent {
    private todoService = inject(TodoService);
    newTodoText = '';
    newTodoCompleted = false;
    filter: FilterId = 'all';
    readonly filters: FilterOption[] = [
        { id: 'all', label: 'Все' },
        { id: 'active', label: 'Активные' },
        { id: 'done', label: 'Выполненные' },
    ];
    get visibleTodos(): Todo[] {
        return this.todoService.getTodos(this.filter);
    }
    get total(): number {
        return this.todoService.countAll();
    }
    get doneCount(): number {
        return this.todoService.countDone();
    }
    get remainingCount(): number {
        return this.total - this.doneCount;
    }
    addTodo(): void {
        const text = this.newTodoText.trim();
        if (!text) {
            return;
        }
        this.todoService.add(text, this.newTodoCompleted);
        this.newTodoText = '';
        this.newTodoCompleted = false;
    }
    toggle(id: string): void {
        this.todoService.toggle(id);
    }
    remove(id: string): void {
        this.todoService.remove(id);
    }
}
