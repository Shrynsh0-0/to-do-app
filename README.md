# To-Do App

A clean, lightweight, dependency-free task manager built with vanilla HTML, CSS, and JavaScript. Includes task priorities, live search, sorting, a completion progress bar, dark mode, and automatic `localStorage` persistence.

## Features

- **Full Task Management:** Add, complete, delete, and edit tasks inline (click **Edit** or double-click any task; press `Enter` to save or `Escape` to cancel).
- **Task Priorities:** Assign `Low`, `Medium`, or `High` priority with color-coded badges and left-border accents.
- **Progress Tracking:** Dynamic completion bar and percentage counter that updates in real time.
- **Search & Filter:** Filter tasks by status (`All`, `Active`, `Completed`), search by keyword, and clear all completed tasks in one click.
- **Sorting:** Order tasks by **Newest**, **Oldest**, or **Priority (High → Low)**.
- **Dark Mode:** Built-in light/dark theme switcher powered by CSS custom properties, saved across sessions.
- **Persistent Storage:** Automatically saves tasks and theme preference to `localStorage` with fallback handling for corrupted data.
- **Responsive & Accessible:** Mobile-friendly layout with semantic HTML and ARIA attributes (`role="tab"`, `aria-selected`, `aria-label`).

## Project Structure

```text
.
├── index.html   # App layout and semantic markup
├── style.css    # Styling, CSS variables, dark theme, and responsive rules
└── app.js       # State management, DOM rendering, search/sort, and localStorage