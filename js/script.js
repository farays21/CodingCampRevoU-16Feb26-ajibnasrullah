class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.render();
    }

    cacheDOM() {
        this.form = document.getElementById('todoForm');
        this.taskInput = document.getElementById('taskInput');
        this.dateInput = document.getElementById('dateInput');
        this.todoList = document.getElementById('todoList');
        this.emptyState = document.getElementById('emptyState');
        this.deleteAllBtn = document.getElementById('deleteAllBtn');
        this.filterBtns = document.querySelectorAll('.btn-filter');
    }

    bindEvents() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        this.deleteAllBtn.addEventListener('click', () => {
            this.deleteAll();
        });

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setFilter(btn.dataset.filter);
                this.updateFilterUI(btn);
            });
        });
    }

    validateInput() {
        const task = this.taskInput.value.trim();
        const date = this.dateInput.value;

        this.taskInput.classList.remove('input-error');
        this.dateInput.classList.remove('input-error');

        let isValid = true;

        if (!task || task.length < 3) {
            this.taskInput.classList.add('input-error');
            isValid = false;
        }

        if (!date) {
            this.dateInput.classList.add('input-error');
            isValid = false;
        } else {
            const selectedDate = new Date(date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate < today) {
                this.dateInput.classList.add('input-error');
                alert('Please select a future date');
                isValid = false;
            }
        }

        if (!isValid) {
            setTimeout(() => {
                this.taskInput.classList.remove('input-error');
                this.dateInput.classList.remove('input-error');
            }, 500);
        }

        return isValid;
    }

    addTodo() {
        if (!this.validateInput()) return;

        const todo = {
            id: Date.now(),
            task: this.taskInput.value.trim(),
            dueDate: this.dateInput.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.save();
        this.render();
        this.form.reset();
 
        this.setDefaultDate();
    }

    toggleComplete(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.save();
            this.render();
        }
    }

    deleteTodo(id) {
        if (confirm('Yakin mau hapus task ini?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.save();
            this.render();
        }
    }

    deleteAll() {
        if (this.todos.length === 0) {
            alert('No tasks to delete!');
            return;
        }

        if (confirm('Lu yakin mau hapus semua jadwal geis?')) {
            this.todos = [];
            this.save();
            this.render();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.render();
    }

    updateFilterUI(activeBtn) {
        this.filterBtns.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'completed':
                return this.todos.filter(t => t.completed);
            case 'pending':
                return this.todos.filter(t => !t.completed);
            default:
                return this.todos;
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    save() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = '';
            this.emptyState.classList.add('show');
            return;
        }
        
        this.emptyState.classList.remove('show');

        this.todoList.innerHTML = filteredTodos.map(todo => `
            <tr class="${todo.completed ? 'completed' : ''}">
                <td class="task-text">${this.escapeHtml(todo.task)}</td>
                <td class="date-cell">${this.formatDate(todo.dueDate)}</td>
                <td>
                    <span class="status-badge ${todo.completed ? 'completed' : 'pending'}">
                        ${todo.completed ? 'Completed' : 'Pending'}
                    </span>
                </td>
                <td class="actions">
                    <button 
                        class="btn-complete" 
                        onclick="app.toggleComplete(${todo.id})"
                        title="${todo.completed ? 'Mark as pending' : 'Mark as complete'}"
                    >
                        ${todo.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button 
                        class="btn-delete" 
                        onclick="app.deleteTodo(${todo.id})"
                        title="Delete task"
                    >
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        this.dateInput.value = today;
    }
}

const app = new TodoApp();

app.setDefaultDate();