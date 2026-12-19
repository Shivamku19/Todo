# 📝 React Todo App (Advanced Architecture)

[![CI](https://github.com/Shivamku19/Todo/actions/workflows/ci.yml/badge.svg)](https://github.com/Shivamku19/Todo/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

A responsive, feature-rich Todo and task productivity application built with **React 19**, **Vite**, and **Bootstrap 5**.

---

## 🚀 Features

### Core Productivity & Task Management
- **🖥️ Full-Viewport Edge-to-Edge Workspace:** Responsive full-screen layout filling 100% of the viewport width and height across List, Kanban Board, and Monthly Calendar views.
- **🗂️ Multiple Perspectives (List, Kanban Board & Calendar):** Switch seamlessly between a classic List view, a drag-and-drop **Kanban Board** (`To Do`, `In Progress`, `Done`), and a **Monthly Calendar** view with day inspection and quick task creation.
- **⌘ Quick Command Palette (`Ctrl+K` / `Cmd+K`):** Jump between views, toggle filters, switch theme, or start new tasks right from your keyboard.
- **☑️ Multi-Select & Batch Actions:** Select multiple tasks at once to mark them done, update priority, or delete in bulk.
- **🗑️ Soft-Delete Trash & Restore:** Deleted tasks move to a dedicated **Trash** tab where you can restore individual items or permanently empty the trash.
- **⚡ Fast Task Creation (`useRef`):** Uncontrolled form inputs leveraging React's `useRef` to eliminate unnecessary re-renders while typing.
- **⏰ Optional Due Date & Time:** Schedule tasks with local-timezone-safe due dates and optional due times (`12-hour` display with time-aware Overdue detection).
- **🔁 Recurring Tasks:** Set tasks to repeat **Daily**, **Weekly**, or **Monthly** (with automatic next-occurrence scheduling and month-end date clamping upon completion).
- **⭐ Star & Pin to Top:** Star critical tasks to pin them to the top of your list with visual gold accent highlighting.
- **📋 Subtask Checklists:** Break down tasks into subtasks with progress tracking bar, item completion toggles, and inline subtask management.
- **✏️ Full Inline Editing:** Edit task title, due date, due time, priority, category, repeat frequency, tags, and notes directly on any task card.
- **🍅 Integrated Pomodoro Focus Timer:** Built-in Pomodoro timer (25m Focus, 5m Short Break, 15m Long Break) tracking completed focus sessions on each task, with auto-play Focus Music option and automatic leaderboard logging.
- **🎧 Focus Music Studio & Dual-Layer Soundscape Mixer:** Synthesized Web Audio API player with 11 distinct tracks across `Music`, `Nature`, and `Brainwaves` categories (`Warm Lo-Fi Beat`, `Felt Piano Reverie`, `Zen Kalimba`, `Midnight Synth Pad`, `Monsoon Rain & Thunder`, `Coastal Ocean Surf`, `Deep Focus Harp`, `Forest Breeze & Birds`, `Crackling Hearth`, `Night Crickets`, `Alpha Study Waves`), dual-layer ambient mixing, and auto-stop sleep timer (`15m`/`30m`/`60m`).
- **🏆 National Focus Consistency League & Winner Payouts:** Compete across India on consistent daily focus hours with a monthly prize podium (**1st: ₹1,500**, **2nd: ₹1,000**, **3rd: ₹500**), live national rank & percentile standing, state filtering, 30-day consistency heatmap, fair-play rules, and configurable **Winner Payout Methods** (**UPI Instant Transfer**, **Bank Transfer IMPS/NEFT**, **PayPal**, and **Amazon/Flipkart Gift Vouchers**) with receipt history.
- **📊 Productivity Insights & Analytics:** Dedicated metrics dashboard tracking task completion rates, active vs. completed counts, priority distribution, focus hours, and health alerts.
- **🔄 Quick Task Duplication:** 1-click clone todos with all their subtasks, tags, and metadata preserved.
- **↕️ Drag-and-Drop & Manual Reordering:** Reorder tasks via HTML5 drag-and-drop handles or up/down controls in Default/Custom Order mode.
- **↩️ Interactive Action Toasts with Instant Undo:** Non-blocking notification toasts with a 5-second undo button for accidental deletions.
- **🔊 Synthesized Web Audio Sound Feedback:** Offline-first sound effects using the browser's Web Audio API for completion chimes and timers, with audio mute toggle.
- **🖨️ Print & PDF Ready Checklist:** Clean print stylesheet hiding all interactive controls for physical checklists or PDF export.

### Organization, Filtering & Customization
- **🌙 Dark / Light Mode:** Fully responsive theme switcher with automatic preference detection, adaptive Bootstrap 5.3 surfaces, and `localStorage` persistence.
- **🏷️ Custom Tags & Clickable Filtering:** Tag tasks (`#work`, `#bug`, `#react`), edit tags inline, and click any tag or category badge directly on a card to filter.
- **📁 Category Filtering & Color Badges:** Assign and filter tasks by category (`Work`, `Personal`, `Shopping`, `Fitness`, `General`) with distinct color themes.
- **📅 Quick Due-Date & Status Filters:** Filter by **All**, **Active**, **Completed**, **Starred**, **Today**, or **Overdue** with live badge counts and an active filter summary bar with one-click **Reset all filters**.
- **🔍 Instant Search & Keyword Highlighting:** Real-time search across task titles, notes, tags, and categories with matched keyword highlighting; selected filter, sort order, and view mode persist across reloads.
- **🔄 Multi-criteria Sorting:** Sort tasks by Default, Custom Order, Due Date & Time, Priority (Urgent, High, Medium, Low), or alphabetical Name.
- **📝 Task Descriptions & Notes:** Add detailed notes or descriptions to tasks with inline editing.
- **💾 Backup, Restore & CSV Export:** Export tasks to formatted **JSON** or **CSV** spreadsheets, and restore or merge JSON backups directly into browser storage.
- **⚠️ Destructive Action Confirmation:** Reusable confirmation dialogs preventing accidental task deletions, completed clears, and full list clears.
- **🎉 Celebratory Empty States:** Dynamic contextual feedback displaying congratulations when all tasks are complete, friendly onboarding for new users, and empty search indicators.
- **⌨️ Keyboard Shortcuts & Modal Escape Support:** Navigate with speed using global shortcuts (`N` for new task, `/` for search, `?` for shortcuts guide, `Esc` to close any modal).

---

## 🛠️ Tech Stack

- **Frontend Library:** [React 19](https://react.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Styling:** [Bootstrap 5](https://getbootstrap.com/) & Scoped CSS Modules
- **Icons:** [React Icons](https://react-icons.github.io/react-icons/) (`react-icons/ri`)
- **State Management:** React Context API & `useReducer` with LocalStorage Synchronization
- **Audio Feedback:** Synthetic Web Audio API (`AudioContext`)
- **Testing:** Native Node.js Test Runner (`node --test`)

---

## 📁 Project Structure

```text
todo-version-3-useref/
├── public/
│   └── vite.svg
├── src/
│   ├── assets/
│   ├── component/
│   │   ├── BulkActionBar.jsx           # Batch action toolbar for multi-selected tasks
│   │   ├── CalendarView.jsx            # Monthly calendar grid with day inspection & quick add
│   │   ├── CommandPaletteModal.jsx     # Ctrl+K quick command palette
│   │   ├── ConfirmModal.jsx            # Reusable confirmation modal for deletions & clears
│   │   ├── DataBackupModal.jsx         # JSON backup/restore & CSV export manager
│   │   ├── ErrorBoundary.jsx           # React error boundary for runtime errors
│   │   ├── FocusMusicPlayer.jsx        # Header Focus Music studio with mixer & sleep timer
│   │   ├── header.jsx                  # Header with title, music player, leaderboard rank & theme toggle
│   │   ├── HighlightText.jsx           # Search keyword highlighter
│   │   ├── item1.jsx                   # Task input form (useRef, date/time, priority, recurrence, tags)
│   │   ├── KanbanBoard.jsx             # Drag-and-drop Kanban workflow board
│   │   ├── KeyboardShortcutsModal.jsx  # Keyboard shortcuts cheatsheet guide
│   │   ├── LeaderboardModal.jsx        # National Focus Consistency League & monthly prize podium
│   │   ├── PomodoroModal.jsx           # Integrated Pomodoro focus timer with session tracking
│   │   ├── ProductivityStatsModal.jsx  # Productivity insights and analytics dashboard
│   │   ├── SearchBar.jsx               # Instant search input
│   │   ├── TaskFilters.jsx             # Status/due-date/trash pills, category/tag filters, sorting & reset bar
│   │   ├── TaskStats.jsx               # Completion percentage & task metrics
│   │   ├── todoitem.jsx                # Todo card with subtasks, star, drag/reorder, inline edit & pomodoro
│   │   ├── todoitems.jsx               # Todo list container with drag-and-drop coordination
│   │   ├── TrashView.jsx               # Soft-delete trash view with restore & empty trash
│   │   ├── ViewSwitcher.jsx            # List / Board / Calendar view switcher
│   │   ├── WinnerPayoutPanel.jsx       # Winner payment method setup, verification & payout receipts
│   │   ├── welcomemess.jsx             # Contextual empty & celebratory states
│   │   └── welcomemess.module.css      # Styling & animations for celebrations
│   ├── context/
│   │   ├── focus-competition-context.js # FocusCompetitionContext & useFocusCompetition hook
│   │   ├── FocusCompetitionContext.jsx  # Focus streak, profile & national standing provider
│   │   ├── focus-music-context.js      # FocusMusicContext & useFocusMusic hook
│   │   ├── FocusMusicContext.jsx       # Focus soundscape mixer & sleep timer provider
│   │   ├── theme-context.js            # ThemeContext & useTheme hook
│   │   ├── ThemeContext.jsx            # Dark/Light mode provider
│   │   ├── toast-context.js            # ToastContext & useToast hook
│   │   ├── ToastContext.jsx            # Actionable toast notifications provider (with Undo)
│   │   └── Toast.css                   # Toast styling
│   ├── hooks/
│   │   └── useEscapeKey.js             # Reusable Escape key handler for modals
│   ├── models/
│   │   └── todo.js                     # Standardized task factory, priority & recurrence constants
│   ├── store/
│   │   ├── todo-action-types.js        # Action type constants
│   │   ├── todo-context.js             # TodoItemsContext & useTodo hook
│   │   ├── todo-items-store.jsx        # Context provider & localStorage sync
│   │   └── todo-reducer.js             # Pure reducer managing task & recurrence state
│   ├── utils/
│   │   ├── dateUtils.js                # Local timezone date/time & recurrence calculations
│   │   ├── exportUtils.js              # RFC 4180 CSV exporter
│   │   ├── focusLeaderboard.js         # Consistency scoring, streaks & national ranking engine
│   │   ├── focusMusic.js               # Web Audio API multi-instrument & soundscape mixer engine
│   │   ├── payoutUtils.js              # Winner payout validation, masking & eligibility helpers
│   │   └── soundEffects.js             # Web Audio API synthesized sound generator
│   ├── App.css                         # Full-viewport layout, dark mode, print & component styles
│   ├── App.jsx                         # Main layout, filter/sort orchestrator & shortcuts
│   └── main.jsx                        # Vite React mount entry
├── tests/
│   ├── leaderboard.test.js             # Unit tests for consistency scoring & national leaderboard
│   ├── payout.test.js                  # Unit tests for winner payout methods & validation
│   ├── todo.test.js                    # Unit tests for task model & todoReducer
│   └── utils.test.js                   # Unit tests for dateUtils, exportUtils & focusMusic
├── package.json
└── vite.config.js
```

---

## ⌨️ Keyboard Shortcuts Reference

| Shortcut | Action |
| :--- | :--- |
| <kbd>Ctrl+K</kbd> | Open quick Command Palette |
| <kbd>N</kbd> | Focus task title input |
| <kbd>/</kbd> | Focus search bar |
| <kbd>M</kbd> | Play / Pause Focus Music |
| <kbd>L</kbd> | Open National Focus Leaderboard |
| <kbd>?</kbd> | Toggle keyboard shortcuts modal |
| <kbd>Esc</kbd> | Close active modal / Clear focus |
| <kbd>Enter</kbd> | Save inline task edit or add task |

---

## 💻 Getting Started

### Prerequisites

Node.js v18 or higher is recommended.

### 1. Installation

```bash
cd todo-version-3-useref
npm install
```

### 2. Run Locally

```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.

### 3. Run Tests & Lint

```bash
npm test
npm run lint
```

### 4. Production Build

```bash
npm run build
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
