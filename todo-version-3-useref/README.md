# 📝 React Todo App (Advanced Architecture)

A responsive, feature-rich Todo and task productivity application built with **React 19**, **Vite**, and **Bootstrap 5**.

---

## 🚀 Features

- **🖥️ Full-Viewport Edge-to-Edge Workspace:** Responsive full-screen layout filling 100% of the viewport width and height across List, Kanban Board, and Monthly Calendar views.
- **🗂️ Multiple Perspectives (List, Kanban Board & Calendar):** Switch seamlessly between List view, drag-and-drop Kanban Board (`To Do`, `In Progress`, `Done`), and a Monthly Calendar view with day inspection and quick task creation.
- **⌘ Quick Command Palette (`Ctrl+K` / `Cmd+K`):** Jump between views, toggle filters, switch themes, or trigger actions from the keyboard.
- **☑️ Multi-Select & Batch Actions:** Select multiple tasks at once to mark them done, update priority, or delete in bulk.
- **🗑️ Soft-Delete Trash & Restore:** Deleted tasks move to a dedicated Trash tab where items can be restored or permanently removed.
- **⚡ Fast Task Creation (`useRef`):** Uncontrolled form inputs leveraging React's `useRef` to eliminate unnecessary re-renders while typing.
- **⭐ Star & Pin to Top:** Star critical tasks to pin them to the top of your list with visual gold accent highlighting.
- **🍅 Integrated Pomodoro Focus Timer:** Built-in Pomodoro timer (25m Focus, 5m Short Break, 15m Long Break) tracking completed focus sessions on each task, with auto-play Focus Music option and leaderboard logging.
- **🎧 Focus Music Studio & Ambient Mixer:** 11 distinct offline Web Audio tracks (`Warm Lo-Fi Beat`, `Felt Piano Reverie`, `Zen Kalimba`, `Midnight Synth Pad`, `Monsoon Rain & Thunder`, `Coastal Ocean Surf`, `Deep Focus Harp`, `Forest Breeze & Birds`, `Crackling Hearth`, `Night Crickets`, `Alpha Study Waves`), dual-layer ambient mixing, and auto-stop sleep timer.
- **🏆 National Focus Consistency League & Winner Payouts:** Compete across India on consistent daily focus hours with a monthly Top 3 prize podium (**₹1,500 / ₹1,000 / ₹500**), live national rank & state filters, 30-day heatmap, fair-play rules, and winner payout setup (**UPI**, **Bank Transfer IMPS/NEFT**, **PayPal**, and **Gift Vouchers**) with receipt history.
- **📊 Productivity Insights & Analytics:** Dedicated metrics dashboard tracking task completion rates, priority distribution, focus hours, and health alerts.
- **🔄 Quick Task Duplication:** 1-click clone todos with all their subtasks, tags, and metadata preserved.
- **↕️ Manual Task Reordering:** Move tasks up and down with dedicated controls and persistent custom ordering.
- **↩️ Interactive Action Toasts with Instant Undo:** Non-blocking notification toasts with a 5-second undo button for accidental deletions.
- **🔊 Synthesized Web Audio Sound Feedback:** Offline-first sound effects using the browser's Web Audio API for completion chimes and timers, with audio mute toggle.
- **🖨️ Print & PDF Ready Checklist:** Clean print stylesheet hiding all interactive controls for physical checklists or PDF export.
- **📁 Category Filtering & Color Badges:** Assign and filter tasks by category (`Work`, `Personal`, `Shopping`, `Fitness`, `General`) with distinct color themes.
- **📋 Subtask Checklists:** Break down tasks into subtasks with progress tracking bar, item completion toggles, and inline subtask management.
- **🌙 Dark / Light Mode:** Fully responsive theme switcher with automatic preference detection and `localStorage` persistence.
- **💾 Backup & Restore (Export/Import):** Export tasks to a formatted JSON file and restore or merge backups directly into your browser storage.
- **🏷️ Custom Tags & Tag Filtering:** Tag tasks with topics (`#work`, `#bug`, `#react`) and filter active tasks by clicking tags.
- **📝 Task Descriptions & Notes:** Add detailed notes or descriptions to tasks with collapsible previews and inline editing.
- **⚠️ Destructive Action Confirmation:** Reusable confirmation dialogs preventing accidental task deletions and bulk clears.
- **⌨️ Keyboard Shortcuts:** Navigate with speed using global shortcuts (`N` for new task, `/` for search, `?` for shortcuts guide, `Esc` to close).
- **🎉 Celebratory Empty States:** Dynamic contextual feedback displaying congratulations when all tasks are complete, friendly onboarding for new users, and empty search indicators.
- **📅 Deadline Status Indicators:** Live badges highlighting tasks that are Overdue, Due Today, or Upcoming.
- **🔍 Search & Filter:** Filter tasks by status (All, Active, Completed, Starred), custom tags, and search text across title, tags, and descriptions.
- **🔄 Multi-criteria Sorting:** Sort tasks by Custom Order, due date, priority (Urgent, High, Medium, Low), or alphabetical title.
- **🔔 Toast Feedback & Error Boundary:** Non-blocking action toasts and a resilient React Error Boundary preventing UI crashes.

---

## 🛠️ Tech Stack

- **Frontend Library:** [React 19](https://react.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Styling:** [Bootstrap 5](https://getbootstrap.com/) & Scoped CSS Modules
- **Icons:** [React Icons](https://react-icons.github.io/react-icons/) (`react-icons/ri`)
- **State Management:** React Context API & `useReducer` with LocalStorage Synchronization
- **Audio Feedback:** Synthetic Web Audio API (`AudioContext`)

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
| <kbd>Esc</kbd> | Close dialogs / Clear focus |
| <kbd>Enter</kbd> | Save inline task edit or add task |

---

## 💻 Getting Started

### Prerequisites

Node.js v18 or higher is recommended.

### 1. Installation

```bash
npm install
```

### 2. Run Locally

```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.

### 3. Production Build

```bash
npm run build
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
