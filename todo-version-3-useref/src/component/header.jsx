import { useState, useRef, useEffect } from "react";
import {
  RiSunLine,
  RiMoonClearLine,
  RiVolumeUpLine,
  RiVolumeMuteLine,
  RiSearchLine,
  RiTimerLine,
  RiTrophyLine,
  RiApps2Line,
  RiArrowDownSLine,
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
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const toolsRef = useRef(null);

  useEffect(() => {
    if (!showToolsMenu) return undefined;
    const handleOutside = (e) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target)) {
        setShowToolsMenu(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setShowToolsMenu(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showToolsMenu]);

  const handleToggleSound = () => {
    const nextState = !soundOn;
    setSoundOn(nextState);
    setSoundEnabled(nextState);
  };

  const statusText =
    activeCount === 0
      ? "All caught up"
      : `${activeCount} ${activeCount === 1 ? "thing" : "things"} to do`;

  return (
    <>
      <header className="d-flex align-items-center justify-content-between mb-4 gap-2 flex-wrap">
        <div className="d-flex align-items-center gap-3">
          <img
            src="/favicon.svg"
            alt=""
            width="34"
            height="34"
            className="flex-shrink-0"
            aria-hidden="true"
          />
          <div>
            <h1 className="simple-header-title mb-0 fs-3 fw-bold">My To-Do List</h1>
            <div className="small text-muted">{statusText}</div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <FocusMusicPlayer />

          <div className="position-relative" ref={toolsRef}>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 rounded-pill px-3 py-1"
              onClick={() => setShowToolsMenu((prev) => !prev)}
              aria-expanded={showToolsMenu}
              aria-label="Extra tools"
            >
              <RiApps2Line size={15} />
              <span className="small fw-medium">Tools</span>
              <RiArrowDownSLine size={14} />
            </button>

            {showToolsMenu && (
              <div
                className="dropdown-menu show dropdown-menu-end shadow p-1 mt-1"
                style={{ minWidth: "215px", position: "absolute", right: 0, top: "100%", zIndex: 1045 }}
              >
                {focusTask && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                    onClick={() => {
                      setIsFocusModalOpen(true);
                      setShowToolsMenu(false);
                    }}
                  >
                    <RiTimerLine size={16} className="text-danger" />
                    <span>Focus Timer</span>
                  </button>
                )}
                {onOpenLeaderboard && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center justify-content-between gap-2 small py-2"
                    onClick={() => {
                      onOpenLeaderboard();
                      setShowToolsMenu(false);
                    }}
                  >
                    <span className="d-flex align-items-center gap-2">
                      <RiTrophyLine size={16} className="text-warning" />
                      <span>Focus Leaderboard</span>
                    </span>
                    {userRank > 0 && (
                      <span className="badge bg-body-secondary text-body rounded-pill">
                        #{userRank}
                      </span>
                    )}
                  </button>
                )}
                {onOpenCommandPalette && (
                  <button
                    type="button"
                    className="dropdown-item rounded d-flex align-items-center gap-2 small py-2"
                    onClick={() => {
                      onOpenCommandPalette();
                      setShowToolsMenu(false);
                    }}
                  >
                    <RiSearchLine size={16} className="text-primary" />
                    <span>Quick Jump</span>
                  </button>
                )}
                <div className="dropdown-divider my-1" />
                <button
                  type="button"
                  className="dropdown-item rounded d-flex align-items-center justify-content-between gap-2 small py-2"
                  onClick={handleToggleSound}
                >
                  <span className="d-flex align-items-center gap-2">
                    {soundOn ? (
                      <RiVolumeUpLine size={16} className="text-primary" />
                    ) : (
                      <RiVolumeMuteLine size={16} className="text-muted" />
                    )}
                    <span>Click Sounds</span>
                  </span>
                  <span className="small text-muted">{soundOn ? "On" : "Off"}</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 rounded-pill px-3 py-1"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? (
              <>
                <RiSunLine size={15} className="text-warning" />
                <span className="d-none d-sm-inline small fw-medium">Light</span>
              </>
            ) : (
              <>
                <RiMoonClearLine size={15} />
                <span className="d-none d-sm-inline small fw-medium">Dark</span>
              </>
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
