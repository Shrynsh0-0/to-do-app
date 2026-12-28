const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const taskCount = document.getElementById("task-count");
const emptyState = document.getElementById("empty-state");
const dateEl = document.getElementById("current-date");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");

dateEl.textContent = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
});

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let editingId = null;

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function getFilteredTasks() {
    if (currentFilter === "active") return tasks.filter((t) => !t.completed);
    if (currentFilter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
}

function renderTasks() {
    list.innerHTML = "";
    const filteredTasks = getFilteredTasks();

    filteredTasks.forEach((task) => {
        const li = document.createElement("li");
        li.className = `task-item${task.completed ? " completed" : ""}`;

        if (editingId === task.id) {
            const editInput = document.createElement("input");
            editInput.type = "text";
            editInput.className = "task-edit-input";
            editInput.value = task.text;

            const saveEdit = () => {
                if (editingId !== task.id) return;
                const trimmed = editInput.value.trim();
                if (trimmed) {
                    updateTaskText(task.id, trimmed);
                } else {
                    editingId = null;
                    renderTasks();
                }
            };

            editInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter") saveEdit();
                if (e.key === "Escape") {
                    editingId = null;
                    renderTasks();
                }
            });
            editInput.addEventListener("blur", saveEdit);

            li.appendChild(editInput);
            list.appendChild(li);
            editInput.focus();
            editInput.select();
            return;
        }

        const label = document.createElement("label");
        label.className = "task-label";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => toggleTask(task.id));

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;
        span.title = "Double-click to edit";
        span.addEventListener("dblclick", (e) => {
            e.preventDefault();
            startEdit(task.id);
        });

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn-edit";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => startEdit(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn-delete";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        label.append(checkbox, span);
        actions.append(editBtn, deleteBtn);
        li.append(label, actions);
        list.appendChild(li);
    });

    const remaining = tasks.filter((t) => !t.completed).length;
    const completedCount = tasks.length - remaining;

    taskCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
    clearCompletedBtn.classList.toggle("hidden", completedCount === 0);

    if (filteredTasks.length === 0) {
        const messages = {
            all: "No tasks yet. Add one above to get started.",
            active: "All caught up! No active tasks.",
            completed: "No completed tasks yet."
        };
        emptyState.textContent = messages[currentFilter];
        emptyState.classList.remove("hidden");
    } else {
        emptyState.classList.add("hidden");
    }
}

function addTask(text) {
    tasks.push({
        id: Date.now(),
        text,
        completed: false
    });
    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    tasks = tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
    );
    saveTasks();
    renderTasks();
}

function startEdit(id) {
    editingId = id;
    renderTasks();
}

function updateTaskText(id, newText) {
    tasks = tasks.map((t) =>
        t.id === id ? { ...t, text: newText } : t
    );
    editingId = null;
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    if (editingId === id) editingId = null;
    saveTasks();
    renderTasks();
}

function clearCompleted() {
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    renderTasks();
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    addTask(text);
    input.value = "";
    input.focus();
});

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
        renderTasks();
    });
});

clearCompletedBtn.addEventListener("click", clearCompleted);

renderTasks();