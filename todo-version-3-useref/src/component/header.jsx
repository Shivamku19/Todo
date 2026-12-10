
import { useState } from "react";
import {
  RiSunLine,
  RiMoonClearLine,
  RiKeyboardLine,
  RiVolumeUpLine,
  RiVolumeMuteLine,
  RiCommandLine,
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
      <header className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <div className="text-start">
          <h1 className="head mb-0 text-start">TODO APP</h1>
          {inProgressCount > 0 && (
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle">
              {inProgressCount} in progress
            </span>
          )}
        </div>
        <div className="d-flex align-items-center gap-2">
          {focusTask && (
            <button
              type="button"
              className="btn btn-outline-primary d-flex align-items-center gap-1 px-2 py-1 rounded-pill small"
              onClick={() => setIsFocusModalOpen(true)}
              title={`Start Pomodoro focus on "${focusTask.name}"`}
              aria-label="Start Pomodoro focus timer"
            >
              <RiTimerLine size={16} />
              <span className="d-none d-sm-inline small">Focus</span>
            </button>
          )}
          {onOpenCommandPalette && (
          <button
            type="button"
            className="btn btn-outline-secondary d-flex align-items-center gap-1 px-2 py-1 rounded-pill small"
            onClick={onOpenCommandPalette}
            title="Command Palette (Ctrl+K)"
            aria-label="Open command palette"
          >
            <RiCommandLine size={16} />
            <span className="d-none d-sm-inline small">Ctrl+K</span>
          </button>
        )}
        <button
          type="button"
          className="btn btn-outline-secondary d-flex align-items-center justify-content-center p-2 rounded-circle"
          onClick={handleToggleSound}
          title={soundOn ? "Mute sound effects" : "Enable sound effects"}
          aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
        >
          {soundOn ? <RiVolumeUpLine size={19} className="text-primary" /> : <RiVolumeMuteLine size={19} className="text-muted" />}
        </button>
        {onOpenShortcuts && (
          <button
            type="button"
            className="btn btn-outline-secondary d-flex align-items-center justify-content-center p-2 rounded-circle"
            onClick={onOpenShortcuts}
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
          >
            <RiKeyboardLine size={19} />
          </button>
        )}
        <button
          type="button"
          className="btn btn-outline-secondary d-flex align-items-center justify-content-center p-2 rounded-circle"
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-label="Toggle dark mode"
        >
          {theme === "dark" ? <RiSunLine size={20} className="text-warning" /> : <RiMoonClearLine size={20} />}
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
