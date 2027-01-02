const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const dueDateInput = document.getElementById("due-date-input");
const prioritySelect = document.getElementById("priority-select");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const themeToggle = document.getElementById("theme-toggle");
const list = document.getElementById("todo-list");
const taskCount = document.getElementById("task-count");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const emptyState = document.getElementById("empty-state");
const dateEl = document.getElementById("current-date");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed");
const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFile = document.getElementById("import-file");
const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toast-message");
const toastUndo = document.getElementById("toast-undo");

const PRIORITY_ORDER = ["low", "medium", "high"];
const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 };

dateEl.textContent = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
});

function initTheme() {
    const savedTheme = localStorage.getItem("theme") || "light";
    applyTheme(savedTheme);
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem("theme", theme);
}

function loadTasks() {
    try {
        const stored = JSON.parse(localStorage.getItem("tasks"));
        return Array.isArray(stored) ? stored : [];
    } catch {
        return [];
    }
}

let tasks = loadTasks();
let currentFilter = "all";
let searchQuery = "";
let currentSort = "newest";
let editingId = null;
let undoSnapshot = null;
let toastTimeout = null;

function generateId() {
    return typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function isOverdue(dueDate, completed) {
    if (!dueDate || completed) return false;
    return dueDate < getTodayISO();
}

function formatDueDate(dueDate) {
    const [year, month, day] = dueDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short"
    });
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function showToast(message, snapshot = null) {
    undoSnapshot = snapshot;
    toastMessage.textContent = message;
    toastUndo.classList.toggle("hidden", !snapshot);
    toast.classList.remove("hidden");

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(hideToast, 5000);
}

function hideToast() {
    toast.classList.add("hidden");
    undoSnapshot = null;
    clearTimeout(toastTimeout);
}

function getVisibleTasks() {
    let result = tasks;

    if (currentFilter === "active") {
        result = result.filter((t) => !t.completed);
    } else if (currentFilter === "completed") {
        result = result.filter((t) => t.completed);
    }

    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        result = result.filter((t) => t.text.toLowerCase().includes(q));
    }

    const sorted = [...result];
    if (currentSort === "newest") {
        sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } else if (currentSort === "oldest") {
        sorted.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    } else if (currentSort === "priority") {
        sorted.sort(
            (a, b) =>
                (PRIORITY_WEIGHT[b.priority || "medium"] || 2) -
                (PRIORITY_WEIGHT[a.priority || "medium"] || 2)
        );
    } else if (currentSort === "dueDate") {
        sorted.sort((a, b) => {
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
        });
    }

    return sorted;
}

function updateProgress(completedCount) {
    const percent = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);
    progressFill.style.width = `${percent}%`;
    progressText.textContent = `${percent}%`;
}

function renderTasks() {
    list.innerHTML = "";
    const visibleTasks = getVisibleTasks();

    visibleTasks.forEach((task) => {
        const priority = task.priority || "medium";
        const li = document.createElement("li");
        li.className = `task-item priority-${priority}${task.completed ? " completed" : ""}`;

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

        const content = document.createElement("div");
        content.className = "task-content";

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;
        span.title = "Double-click to edit";
        span.addEventListener("dblclick", (e) => {
            e.preventDefault();
            startEdit(task.id);
        });

        content.appendChild(span);

        if (task.dueDate) {
            const dueEl = document.createElement("span");
            const overdue = isOverdue(task.dueDate, task.completed);
            dueEl.className = `due-date${overdue ? " overdue" : ""}`;
            dueEl.textContent = overdue
                ? `Overdue · ${formatDueDate(task.dueDate)}`
                : `Due ${formatDueDate(task.dueDate)}`;
            content.appendChild(dueEl);
        }

        const badge = document.createElement("button");
        badge.type = "button";
        badge.className = `priority-badge ${priority}`;
        badge.textContent = priority;
        badge.title = "Click to change priority";
        badge.addEventListener("click", () => cyclePriority(task.id));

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

        label.append(checkbox, content);
        actions.append(badge, editBtn, deleteBtn);
        li.append(label, actions);
        list.appendChild(li);
    });

    const remaining = tasks.filter((t) => !t.completed).length;
    const completedCount = tasks.length - remaining;

    taskCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
    clearCompletedBtn.classList.toggle("hidden", completedCount === 0);
    updateProgress(completedCount);

    if (visibleTasks.length === 0) {
        if (searchQuery) {
            emptyState.textContent = `No tasks matching "${searchQuery}".`;
        } else {
            const messages = {
                all: "No tasks yet. Add one above to get started.",
                active: "All caught up! No active tasks.",
                completed: "No completed tasks yet."
            };
            emptyState.textContent = messages[currentFilter];
        }
        emptyState.classList.remove("hidden");
    } else {
        emptyState.classList.add("hidden");
    }
}

function addTask(text, priority, dueDate) {
    tasks.push({
        id: generateId(),
        text,
        priority,
        dueDate: dueDate || null,
        completed: false,
        createdAt: Date.now()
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

function cyclePriority(id) {
    tasks = tasks.map((t) => {
        if (t.id !== id) return t;
        const currentIndex = PRIORITY_ORDER.indexOf(t.priority || "medium");
        const nextPriority = PRIORITY_ORDER[(currentIndex + 1) % PRIORITY_ORDER.length];
        return { ...t, priority: nextPriority };
    });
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
    const previousTasks = [...tasks];
    tasks = tasks.filter((t) => t.id !== id);
    if (editingId === id) editingId = null;
    saveTasks();
    renderTasks();
    showToast("Task deleted.", previousTasks);
}

function clearCompleted() {
    const previousTasks = [...tasks];
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    renderTasks();
    showToast("Completed tasks cleared.", previousTasks);
}

function exportTasks() {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tasks-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Tasks exported as JSON.");
}

function importTasks(file) {
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(reader.result);
            if (!Array.isArray(parsed)) throw new Error("Invalid format");

            const sanitized = parsed
                .filter((item) => item && typeof item.text === "string" && item.text.trim())
                .map((item) => ({
                    id: item.id || generateId(),
                    text: item.text.trim(),
                    priority: PRIORITY_ORDER.includes(item.priority) ? item.priority : "medium",
                    dueDate: typeof item.dueDate === "string" ? item.dueDate : null,
                    completed: Boolean(item.completed),
                    createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now()
                }));

            const previousTasks = [...tasks];
            tasks = sanitized;
            saveTasks();
            renderTasks();
            showToast(`Imported ${sanitized.length} tasks.`, previousTasks);
        } catch {
            showToast("Could not import file. Please select a valid JSON backup.");
        }
    };
    reader.readAsText(file);
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    addTask(text, prioritySelect.value, dueDateInput.value);
    input.value = "";
    dueDateInput.value = "";
    prioritySelect.value = "medium";
    input.focus();
});

searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderTasks();
});

sortSelect.addEventListener("change", (e) => {
    currentSort = e.target.value;
    renderTasks();
});

themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
});

exportBtn.addEventListener("click", exportTasks);

importBtn.addEventListener("click", () => {
    importFile.value = "";
    importFile.click();
});

importFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) importTasks(file);
});

toastUndo.addEventListener("click", () => {
    if (!undoSnapshot) return;
    tasks = undoSnapshot;
    saveTasks();
    renderTasks();
    hideToast();
});

document.addEventListener("keydown", (e) => {
    const tag = document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "/") {
        e.preventDefault();
        searchInput.focus();
    } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        input.focus();
    }
});

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        filterButtons.forEach((b) => {
            const isActive = b === btn;
            b.classList.toggle("active", isActive);
            b.setAttribute("aria-selected", String(isActive));
        });
        renderTasks();
    });
});

clearCompletedBtn.addEventListener("click", clearCompleted);

initTheme();
renderTasks();