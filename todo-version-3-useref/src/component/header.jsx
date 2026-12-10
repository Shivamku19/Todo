import { useState } from "react";
import {
  RiSunLine,
  RiMoonClearLine,
  RiKeyboardLine,
  RiVolumeUpLine,
  RiVolumeMuteLine,
  RiSearchLine,
  RiTimerLine,
} from "react-icons/ri";
import { useTheme } from "../context/theme-context";
import { isSoundEnabled, setSoundEnabled } from "../utils/soundEffects";
import PomodoroModal from "./PomodoroModal";

function Header({
  onOpenShortcuts,
  onOpenCommandPalette,
  focusTask = null,
  inProgressCount = 0,
}) {
  const { theme, toggleTheme } = useTheme();
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);

  const handleToggleSound = () => {
    const nextState = !soundOn;
    setSoundOn(nextState);
    setSoundEnabled(nextState);
  };

  return (
    <>
      <header className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <div className="d-flex align-items-center gap-2">
          <h1 className="head mb-0 fs-3 fw-bold">Tasks</h1>
          {inProgressCount > 0 && (
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle">
              {inProgressCount} active
            </span>
          )}
        </div>
        <div className="d-flex align-items-center gap-1">
          {focusTask && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none text-secondary p-2"
              onClick={() => setIsFocusModalOpen(true)}
              title={`Focus timer (${focusTask.name})`}
              aria-label="Start Pomodoro focus timer"
            >
              <RiTimerLine size={18} />
            </button>
          )}
          {onOpenCommandPalette && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-2 py-1 rounded-pill"
              onClick={onOpenCommandPalette}
              title="Quick Command Palette (Ctrl+K)"
              aria-label="Open command palette"
            >
              <RiSearchLine size={14} />
              <span className="d-none d-sm-inline small">Ctrl+K</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-link text-decoration-none p-2"
            onClick={handleToggleSound}
            title={soundOn ? "Mute sound effects" : "Enable sound effects"}
            aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
          >
            {soundOn ? (
              <RiVolumeUpLine size={18} className="text-primary" />
            ) : (
              <RiVolumeMuteLine size={18} className="text-muted" />
            )}
          </button>
          {onOpenShortcuts && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none text-secondary p-2"
              onClick={onOpenShortcuts}
              title="Keyboard shortcuts (?)"
              aria-label="Keyboard shortcuts"
            >
              <RiKeyboardLine size={18} />
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-link text-decoration-none p-2"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? (
              <RiSunLine size={18} className="text-warning" />
            ) : (
              <RiMoonClearLine size={18} className="text-secondary" />
            )}
          </button>
        </div>
      </header>
      <PomodoroModal
        isOpen={isFocusModalOpen && Boolean(focusTask)}
        onClose={() => setIsFocusModalOpen(false)}
        task={focusTask}
      />
    </>
  );
}

export default Header;
