import { useState } from "react";
import {
  RiSunLine,
  RiMoonClearLine,
  RiVolumeUpLine,
  RiVolumeMuteLine,
  RiSearchLine,
  RiTimerLine,
  RiTrophyLine,
} from "react-icons/ri";
import { useTheme } from "../context/theme-context";
import { useFocusCompetition } from "../context/focus-competition-context";
import { isSoundEnabled, setSoundEnabled } from "../utils/soundEffects";
import PomodoroModal from "./PomodoroModal";
import FocusMusicPlayer from "./FocusMusicPlayer";

function Header({
  onOpenCommandPalette,
  onOpenLeaderboard,
  focusTask = null,
  activeCount = 0,
}) {
  const { theme, toggleTheme } = useTheme();
  const { userRank } = useFocusCompetition();
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);

  const handleToggleSound = () => {
    const nextState = !soundOn;
    setSoundOn(nextState);
    setSoundEnabled(nextState);
  };

  return (
    <>
      <header className="d-flex align-items-center justify-content-between mb-3 gap-2">
        <div className="d-flex align-items-center gap-2">
          <img
            src="/favicon.svg"
            alt=""
            width="28"
            height="28"
            className="flex-shrink-0"
            aria-hidden="true"
          />
          <h1 className="head mb-0 fs-3 fw-bold">Tasks</h1>
          {activeCount > 0 && (
            <span className="small text-muted">
              {activeCount} left
            </span>
          )}
        </div>
        <div className="d-flex align-items-center gap-1">
          <FocusMusicPlayer />
          {onOpenLeaderboard && (
            <button
              type="button"
              className="btn btn-sm d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill header-icon-btn btn-link text-decoration-none text-secondary"
              onClick={onOpenLeaderboard}
              title="National Focus Consistency Leaderboard (Top 3 win ₹1,500 / ₹1,000 / ₹500)"
              aria-label="Open National Focus Leaderboard"
            >
              <RiTrophyLine size={17} className="text-warning" />
              {userRank > 0 && (
                <span className="d-none d-sm-inline small fw-semibold text-body">
                  #{userRank}
                </span>
              )}
            </button>
          )}
          {focusTask && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none text-secondary p-2 header-icon-btn"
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
              className="btn btn-sm btn-link text-decoration-none text-secondary p-2 header-icon-btn"
              onClick={onOpenCommandPalette}
              title="Quick Command Palette (Ctrl+K)"
              aria-label="Open command palette"
            >
              <RiSearchLine size={18} />
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-link text-decoration-none p-2 header-icon-btn"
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
          <button
            type="button"
            className="btn btn-sm btn-link text-decoration-none p-2 header-icon-btn"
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
