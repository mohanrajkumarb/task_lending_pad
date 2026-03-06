let todos = [];
let currentSort = { key: 'title', order: 'asc' };
let editingId = null;

// 1. Initial Load
async function init() {
    const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=20');
    const data = await response.json();

    // Setup dates as per instructions (1/1/2024 to 7/1/2024)
    const start = new Date(2024, 0, 1).getTime();
    const end = new Date(2024, 6, 1).getTime();

    todos = data.map(item => ({
        ...item,
        creationDate: new Date(start + Math.random() * (end - start))
    }));

    render(todos);
}

// 2. Render Function
function render(items) {
    const tbody = document.getElementById('todo-body');
    tbody.innerHTML = items.map(todo => `
        <tr>
            <td><input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleCheck(${todo.id})"></td>
            <td>
                <span class="edit-btn" onclick="openSidebar(${todo.id})">📝</span>
                <span class="${todo.completed ? 'strikethrough' : ''}">${todo.title}</span>
            </td>
            <td class="text-right">${todo.creationDate.toLocaleDateString('en-US')}</td>
            <td class="delete-btn" onclick="deleteItem(${todo.id})">🗑️</td>
        </tr>
    `).join('');
}

// 3. Sorting Logic
function handleSort(key) {
    currentSort.order = currentSort.order === 'asc' ? 'desc' : 'asc';
    const sorted = [...todos].sort((a, b) => {
        let valA = a[key];
        let valB = b[key];
        if (key === 'creationDate') { valA = a[key].getTime(); valB = b[key].getTime(); }
        return currentSort.order === 'asc' ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
    render(sorted);
}

// 4. Filter Logic
function applyFilters() {
    const startVal = document.getElementById('startDate').value;
    const endVal = document.getElementById('endDate').value;

    const filtered = todos.filter(t => {
        const time = t.creationDate.getTime();
        const startLimit = startVal ? new Date(startVal).getTime() : 0;
        const endLimit = endVal ? new Date(endVal).getTime() : Infinity;
        return time >= startLimit && time <= endLimit;
    });
    render(filtered);
}

function resetFilters() {
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    render(todos);
}

// 5. Sidebar & Edit Logic
function openSidebar(id) {
    editingId = id;
    const item = todos.find(t => t.id === id);
    document.getElementById('description-box').value = item.title;
    document.getElementById('sidebar').classList.add('active');
    document.getElementById('overlay').classList.add('active');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('active');
    document.getElementById('overlay').classList.remove('active');
}

function saveDescription() {
    const newText = document.getElementById('description-box').value;
    const index = todos.findIndex(t => t.id === editingId);
    todos[index].title = newText;
    render(todos);
    closeSidebar();
}

function toggleCheck(id) {
    const index = todos.findIndex(t => t.id === id);
    todos[index].completed = !todos[index].completed;
    render(todos);
}

function deleteItem(id) {
    todos = todos.filter(t => t.id !== id);
    render(todos);
}

init();