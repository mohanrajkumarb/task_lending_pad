import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ITodo } from './models/todo.interface';

@Component({
    selector: 'app-todo',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './todo.component.html',
    styleUrl: './todo.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TodoComponent implements OnInit {
    // Master data and UI state signals
    todos = signal<ITodo[]>([]);
    displayedTodos = signal<ITodo[]>([]);
    startDate = signal<string>('');
    endDate = signal<string>('');
    isSidebarOpen = signal(false);
    editingTodo = signal<ITodo | null>(null);

    async ngOnInit() {
        // Fetch 20 items from specific API
        const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=20');
        const data = await res.json();

        // Random Date Logic (1/1/2024 to 7/1/2024)
        const start = new Date(2024, 0, 1).getTime();
        const end = new Date(2024, 6, 1).getTime();

        const processed: ITodo[] = data.map((item: any) => ({
            ...item,
            creationDate: new Date(start + Math.random() * (end - start))
        }));

        this.todos.set(processed);
        this.displayedTodos.set(processed);
    }

    applyFilters() {
        const s = this.startDate() ? new Date(this.startDate()).setHours(0, 0, 0, 0) : 0;
        const e = this.endDate() ? new Date(this.endDate()).setHours(23, 59, 59, 999) : Infinity;

        const filtered = this.todos().filter(t => {
            const time = t.creationDate.getTime();
            return time >= s && time <= e;
        });
        this.displayedTodos.set(filtered);
    }

    resetFilters() {
        this.startDate.set('');
        this.endDate.set('');
        this.displayedTodos.set(this.todos());
    }

    handleSort(key: string) {
        const sorted = [...this.displayedTodos()].sort((a: any, b: any) => {
            const valA = key === 'creationDate' ? a[key].getTime() : a[key];
            const valB = key === 'creationDate' ? b[key].getTime() : b[key];
            return valA > valB ? 1 : -1;
        });
        this.displayedTodos.set(sorted);
    }

    openSidebar(todo: ITodo) {
        this.editingTodo.set({ ...todo });
        this.isSidebarOpen.set(true);
    }

    updateTitle(newTitle: string) {
        if (this.editingTodo()) {
            this.editingTodo.set({ ...this.editingTodo()!, title: newTitle });
        }
    }

    save() {
        const updated = this.editingTodo();
        if (updated) {
            this.todos.update(list => list.map(t => t.id === updated.id ? updated : t));
            this.applyFilters();
        }
        this.isSidebarOpen.set(false);
    }
}