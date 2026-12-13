import { useState, useEffect } from "react";
import Header from "./component/header";
import Item1 from "./component/item1";
import Todoitems from "./component/todoitems";
import Welcomemess from "./component/welcomemess";
import TaskFilters from "./component/TaskFilters";
import SearchBar from "./component/SearchBar";
import TaskStats from "./component/TaskStats";
import ViewSwitcher from "./component/ViewSwitcher";
import KanbanBoard from "./component/KanbanBoard";
import CalendarView from "./component/CalendarView";
import BulkActionBar from "./component/BulkActionBar";
import TrashView from "./component/TrashView";
import CommandPaletteModal from "./component/CommandPaletteModal";
import KeyboardShortcutsModal from "./component/KeyboardShortcutsModal";
import LeaderboardModal from "./component/LeaderboardModal";
import { TodoItemsContextProvider } from "./store/todo-items-store";
import { useTodo } from "./store/todo-context";
import { TASK_STATUS } from "./models/todo";
import { getDueDateStatus } from "./utils/dateUtils";
import { ToastProvider } from "./context/ToastContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useTheme } from "./context/theme-context";
import { FocusMusicProvider } from "./context/FocusMusicContext";
import { useFocusMusic } from "./context/focus-music-context";
import { FocusCompetitionProvider } from "./context/FocusCompetitionContext";
import "./App.css";

const FILTER_STORAGE_KEY = "todo_filter_pref_v1";
const SORT_STORAGE_KEY = "todo_sort_pref_v1";
const VIEW_STORAGE_KEY = "todo_view_pref_v1";
const VALID_FILTERS = ["all", "active", "completed", "starred", "today", "overdue", "trash"];
const VALID_SORTS = ["default", "manual", "newest", "dueDate", "priority", "name"];
const VALID_VIEWS = ["list", "kanban", "calendar"];

function getStoredPref(key, validValues, fallback) {
  try {
    const val = localStorage.getItem(key);
    return validValues.includes(val) ? val : fallback;
  } catch {
    return fallback;
  }
}

function AppContent() {
  const {
    todoItems,
    clearAll,
    clearCompleted,
    toggleAllCompleted,
    bulkComplete,
    bulkDelete,
    bulkUpdatePriority,
  } = useTodo();
  const { toggleTheme } = useTheme();
  const {
    togglePlay: toggleFocusMusic,
    nextTrack: nextFocusTrack,
    toggleLayer: toggleFocusLayer,
  } = useFocusMusic();
  const [filter, setFilter] = useState(() => getStoredPref(FILTER_STORAGE_KEY, VALID_FILTERS, "all"));
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState(() => getStoredPref(SORT_STORAGE_KEY, VALID_SORTS, "default"));
  const [viewMode, setViewMode] = useState(() => getStoredPref(VIEW_STORAGE_KEY, VALID_VIEWS, "list"));
  const [selectedTag, setSelectedTag] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(FILTER_STORAGE_KEY, filter);
    } catch {
      // ignore storage errors
    }
  }, [filter]);

  useEffect(() => {
    try {
      localStorage.setItem(SORT_STORAGE_KEY, sortBy);
    } catch {
      // ignore storage errors
    }
  }, [sortBy]);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
    } catch {
      // ignore storage errors
    }
  }, [viewMode]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
      const isInput = activeTag === "input" || activeTag === "textarea" || activeTag === "select";

      if (e.key === "?" && !isInput) {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
      } else if (e.key === "/" && !isInput) {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"], input[placeholder*="Search"]');
        searchInput?.focus();
      } else if ((e.key === "n" || e.key === "N") && !isInput) {
        e.preventDefault();
        const taskInput = document.querySelector("input.todo");
        taskInput?.focus();
      } else if ((e.key === "m" || e.key === "M") && !isInput) {
        e.preventDefault();
        toggleFocusMusic();
      } else if ((e.key === "l" || e.key === "L") && !isInput) {
        e.preventDefault();
        setIsLeaderboardOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsShortcutsOpen(false);
        setIsCommandPaletteOpen(false);
        setIsLeaderboardOpen(false);
        if (isInput && document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleFocusMusic]);

  const nonTrashedItems = todoItems.filter((t) => !t.trashed);
  const trashedItems = todoItems.filter((t) => t.trashed);

  const allTags = Array.from(
    new Set(nonTrashedItems.flatMap((item) => (Array.isArray(item.tags) ? item.tags : [])))
  ).filter(Boolean);

  const allCategories = Array.from(
    new Set(nonTrashedItems.map((item) => item.category).filter(Boolean))
  );

  const counts = {
    all: nonTrashedItems.length,
    active: nonTrashedItems.filter((t) => !t.completed).length,
    completed: nonTrashedItems.filter((t) => t.completed).length,
    starred: nonTrashedItems.filter((t) => t.isPinned).length,
    today: nonTrashedItems.filter((t) => getDueDateStatus(t.dueDate, t.completed, t.dueTime)?.type === "today").length,
    overdue: nonTrashedItems.filter((t) => getDueDateStatus(t.dueDate, t.completed, t.dueTime)?.type === "overdue").length,
    trash: trashedItems.length,
  };

  useEffect(() => {
    const pendingCount = counts.active;
    document.title = pendingCount > 0 ? `(${pendingCount}) Tasks - Todo App` : "Todo App";
  }, [counts.active]);

  const filteredItems = nonTrashedItems.filter((item) => {
    if (filter === "active" && item.completed) return false;
    if (filter === "completed" && !item.completed) return false;
    if (filter === "starred" && !item.isPinned) return false;
    if (filter === "today" && getDueDateStatus(item.dueDate, item.completed, item.dueTime)?.type !== "today") {
      return false;
    }
    if (filter === "overdue" && getDueDateStatus(item.dueDate, item.completed, item.dueTime)?.type !== "overdue") {
      return false;
    }
    if (selectedCategory && item.category !== selectedCategory) {
      return false;
    }
    if (selectedPriority !== "all" && (item.priority || "medium").toLowerCase() !== selectedPriority) {
      return false;
    }
    if (selectedTag && (!Array.isArray(item.tags) || !item.tags.includes(selectedTag))) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = (item.name || "").toLowerCase().includes(q);
      const descMatch = (item.description || "").toLowerCase().includes(q);
      const categoryMatch = (item.category || "").toLowerCase().includes(q);
      const tagsMatch = Array.isArray(item.tags) && item.tags.some((t) => t.toLowerCase().includes(q));
      return nameMatch || descMatch || categoryMatch || tagsMatch;
    }

    return true;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    // Pinned tasks float to top
    if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
      return a.isPinned ? -1 : 1;
    }
    if (sortBy === "newest") {
      return (b.createdAt || "").localeCompare(a.createdAt || "");
    }
    if (sortBy === "dueDate") {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      const dateA = `${a.dueDate}T${a.dueTime || "23:59"}`;
      const dateB = `${b.dueDate}T${b.dueTime || "23:59"}`;
      return dateA.localeCompare(dateB);
    }
    if (sortBy === "priority") {
      const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };
      const weightA = priorityWeight[a.priority?.toLowerCase()] || 0;
      const weightB = priorityWeight[b.priority?.toLowerCase()] || 0;
      return weightB - weightA;
    }
    if (sortBy === "name") {
      return (a.name || "").localeCompare(b.name || "");
    }
    return 0;
  });

  const hasActiveFilters =
    filter !== "all" ||
    Boolean(searchQuery.trim()) ||
    Boolean(selectedTag) ||
    Boolean(selectedCategory) ||
    selectedPriority !== "all";

  const handleResetFilters = () => {
    setFilter("all");
    setSearchQuery("");
    setSelectedTag(null);
    setSelectedCategory(null);
    setSelectedPriority("all");
  };

  const validSelectedIds = selectedIds.filter((id) =>
    sortedItems.some((item) => (item.id || item.name) === id)
  );

  const handleToggleSelectId = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      if (prev) setSelectedIds([]);
      return !prev;
    });
  };

  const commands = [
    { id: "new-task", label: "Create New Task", category: "Task", action: () => document.querySelector("input.todo")?.focus() },
    { id: "search", label: "Focus Search Bar", category: "Search", action: () => document.querySelector('input[placeholder*="Search"]')?.focus() },
    { id: "view-list", label: "Switch to List View", category: "View", action: () => setViewMode("list") },
    { id: "view-kanban", label: "Switch to Kanban Board View", category: "View", action: () => setViewMode("kanban") },
    { id: "view-calendar", label: "Switch to Calendar View", category: "View", action: () => setViewMode("calendar") },
    { id: "filter-all", label: "Show All Tasks", category: "Filter", action: () => setFilter("all") },
    { id: "filter-active", label: "Show Active Tasks", category: "Filter", action: () => setFilter("active") },
    { id: "filter-today", label: "Show Tasks Due Today", category: "Filter", action: () => setFilter("today") },
    { id: "filter-overdue", label: "Show Overdue Tasks", category: "Filter", action: () => setFilter("overdue") },
    { id: "filter-starred", label: "Show Starred Tasks", category: "Filter", action: () => setFilter("starred") },
    { id: "reset-filters", label: "Reset All Filters", category: "Filter", action: handleResetFilters },
    { id: "toggle-select", label: "Toggle Multi-Select Mode", category: "Bulk", action: () => { setViewMode("list"); handleToggleSelectionMode(); } },
    { id: "open-leaderboard", label: "Open National Focus Leaderboard (Top 3 Prizes)", category: "Competition", action: () => setIsLeaderboardOpen(true) },
    { id: "toggle-music", label: "Play / Pause Focus Music", category: "Focus", action: toggleFocusMusic },
    { id: "next-track", label: "Next Focus Music Track", category: "Focus", action: nextFocusTrack },
    { id: "toggle-layer", label: "Toggle Ambient Sound Layer Mix", category: "Focus", action: toggleFocusLayer },
    { id: "toggle-theme", label: "Toggle Light / Dark Theme", category: "Appearance", action: toggleTheme },
    { id: "shortcuts", label: "Show Keyboard Shortcuts", category: "Help", action: () => setIsShortcutsOpen(true) },
  ];

  const inProgressTasks = nonTrashedItems.filter(
    (t) => !t.completed && t.status === TASK_STATUS.IN_PROGRESS
  );
  const focusTask =
    inProgressTasks[0] ||
    nonTrashedItems.find((t) => !t.completed && t.isPinned) ||
    nonTrashedItems.find((t) => !t.completed) ||
    null;

  return (
    <div className={`todo-container container-fluid ${viewMode !== "list" ? "todo-container-wide" : ""}`}>
      <Header
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
        focusTask={focusTask}
        activeCount={counts.active}
      />
      <Item1 />
      <TaskStats total={counts.all} completed={counts.completed} />
      {(counts.all > 0 || counts.trash > 0) && (
        <>
          <div className="d-flex align-items-center justify-content-between gap-2 my-2">
            <div className="flex-grow-1" style={{ minWidth: "180px" }}>
              <SearchBar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
            </div>
            <ViewSwitcher viewMode={viewMode} onViewChange={setViewMode} />
          </div>
          <TaskFilters
            currentFilter={filter}
            onFilterChange={setFilter}
            counts={counts}
            visibleCount={sortedItems.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            onClearCompleted={clearCompleted}
            onClearAll={clearAll}
            onToggleAll={toggleAllCompleted}
            sortBy={sortBy}
            onSortChange={setSortBy}
            allTags={allTags}
            selectedTag={selectedTag}
            onSelectTag={setSelectedTag}
            allCategories={allCategories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedPriority={selectedPriority}
            onSelectPriority={setSelectedPriority}
            isSelectionMode={isSelectionMode}
            onToggleSelectionMode={viewMode === "list" ? handleToggleSelectionMode : undefined}
            onOpenShortcuts={() => setIsShortcutsOpen(true)}
          />
        </>
      )}
      {viewMode === "list" && isSelectionMode && (
        <BulkActionBar
          selectedCount={validSelectedIds.length}
          totalVisibleCount={sortedItems.length}
          onSelectAll={() => setSelectedIds(sortedItems.map((item) => item.id || item.name))}
          onDeselectAll={() => setSelectedIds([])}
          onBulkComplete={() => {
            bulkComplete(validSelectedIds);
            setSelectedIds([]);
          }}
          onBulkDelete={() => {
            bulkDelete(validSelectedIds);
            setSelectedIds([]);
          }}
          onBulkPriority={(priority) => {
            bulkUpdatePriority(validSelectedIds, priority);
          }}
          onExitSelection={() => {
            setIsSelectionMode(false);
            setSelectedIds([]);
          }}
        />
      )}
      <div className="app-workspace-content">
      {filter === "trash" ? (
        <TrashView trashedItems={trashedItems} />
      ) : (
        <>
          {viewMode !== "calendar" && (
            <Welcomemess
              todoitems={sortedItems}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
            />
          )}
          {viewMode === "calendar" ? (
            <CalendarView todoitems={sortedItems} />
          ) : (
            sortedItems.length > 0 && (
              viewMode === "kanban" ? (
                <KanbanBoard todoitems={sortedItems} searchQuery={searchQuery} />
              ) : (
                <Todoitems
                  todoitems={sortedItems}
                  sortBy={sortBy}
                  canReorder={!hasActiveFilters}
                  selectedTag={selectedTag}
                  onSelectTag={(tag) => setSelectedTag((prev) => (prev === tag ? null : tag))}
                  selectedCategory={selectedCategory}
                  onSelectCategory={(cat) => setSelectedCategory((prev) => (prev === cat ? null : cat))}
                  isSelectionMode={isSelectionMode}
                  selectedIds={validSelectedIds}
                  onToggleSelect={handleToggleSelectId}
                  searchQuery={searchQuery}
                />
              )
            )
          )}
        </>
      )}
      </div>
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        commands={commands}
      />
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <FocusMusicProvider>
          <FocusCompetitionProvider>
            <TodoItemsContextProvider>
              <AppContent />
            </TodoItemsContextProvider>
          </FocusCompetitionProvider>
        </FocusMusicProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
