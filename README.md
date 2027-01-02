# To-Do App

A clean, lightweight, dependency-free task manager built with vanilla HTML, CSS, and JavaScript. Includes task priorities, due dates with overdue alerts, undo-delete notifications, live search, sorting, JSON backup/restore, a completion progress bar, dark mode, and automatic `localStorage` persistence.

## Features

- **Full Task Management:** Add, complete, delete, and edit tasks inline (click **Edit** or double-click any task; press `Enter` to save or `Escape` to cancel).
- **Interactive Task Priorities:** Assign `Low`, `Medium`, or `High` priority with color-coded badges and left-border accents. Click any priority badge to cycle it inline.
- **Due Dates & Overdue Alerts:** Attach optional due dates to tasks; incomplete tasks past their due date are automatically highlighted as overdue.
- **Undo Toast Notifications:** Deleting a task, clearing completed tasks, or importing a backup triggers a 5-second toast notification with an **Undo** action to restore the previous state.
- **JSON Export & Import:** Download your tasks as a `.json` backup file and restore them anytime with built-in format validation.
- **Progress Tracking:** Dynamic completion bar and percentage counter that updates in real time.
- **Search & Filter:** Filter tasks by status (`All`, `Active`, `Completed`), search by keyword, and clear all completed tasks in one click.
- **Sorting:** Order tasks by **Newest**, **Oldest**, **Priority (High → Low)**, or **Due Date (Earliest First)**.
- **Dark Mode:** Built-in light/dark theme switcher powered by CSS custom properties, saved across sessions.
- **Persistent Storage:** Automatically saves tasks and theme preference to `localStorage` with fallback handling for corrupted data.
- **Responsive & Accessible:** Mobile-friendly layout with semantic HTML and ARIA attributes (`role="tab"`, `aria-selected`, `aria-live="polite"`, `aria-label`).

## Project Structure

```text
.
├── index.html   # App layout, form controls, footer actions, and toast markup
├── style.css    # Styling, CSS variables, dark theme, and responsive rules
├── app.js       # State management, DOM rendering, JSON import/export, and localStorage
└── README.md    # Project documentation