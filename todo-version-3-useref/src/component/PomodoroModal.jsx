import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  RiPlayFill,
  RiPauseFill,
  RiRestartLine,
  RiCloseLine,
  RiTimerLine,
  RiHeadphoneLine,
} from "react-icons/ri";
import { useTodo } from "../store/todo-context";
import { useToast } from "../context/toast-context";
import { useFocusMusic } from "../context/focus-music-context";
import { useFocusCompetition } from "../context/focus-competition-context";
import { playTimerAlarmSound } from "../utils/soundEffects";
import { useEscapeKey } from "../hooks/useEscapeKey";

const MODES = {
  WORK: { label: "Work Focus", duration: 25 * 60, color: "primary" },
  SHORT_BREAK: { label: "Short Break", duration: 5 * 60, color: "success" },
  LONG_BREAK: { label: "Long Break", duration: 15 * 60, color: "info" },
};

function PomodoroModal({ isOpen, onClose, task, onFocusSessionComplete }) {
  const { incrementPomodoro } = useTodo();
  const { showToast } = useToast();
  const { logFocusMinutes, userRank, userStats } = useFocusCompetition();
  const {
    isPlaying: isMusicPlaying,
    trackId,
    tracks,
    autoPlayWithPomodoro,
    setAutoPlayWithPomodoro,
    startMusic,
    togglePlay: toggleMusic,
    selectTrack,
  } = useFocusMusic();

  const [modeKey, setModeKey] = useState("WORK");
  const [totalDuration, setTotalDuration] = useState(MODES.WORK.duration);
  const [timeLeft, setTimeLeft] = useState(MODES.WORK.duration);
  const [isRunning, setIsRunning] = useState(false);
  const prevTitleRef = useRef(null);

  useEscapeKey(isOpen, onClose);

  const activeMode = MODES[modeKey];

  useEffect(() => {
    setTotalDuration(MODES[modeKey].duration);
    setTimeLeft(MODES[modeKey].duration);
    setIsRunning(false);
  }, [modeKey, isOpen]);

  useEffect(() => {
    if (!isOpen || !isRunning) return undefined;
    prevTitleRef.current = document.title;
    return () => {
      if (prevTitleRef.current !== null) {
        document.title = prevTitleRef.current;
        prevTitleRef.current = null;
      }
    };
  }, [isOpen, isRunning]);

  useEffect(() => {
    if (!isOpen || !isRunning) return;
    const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    const secs = String(timeLeft % 60).padStart(2, "0");
    document.title = `${mins}:${secs} · ${activeMode.label}`;
  }, [isOpen, isRunning, timeLeft, activeMode.label]);

  useEffect(() => {
    let interval = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      setIsRunning(false);
      playTimerAlarmSound();
      if (modeKey === "WORK") {
        const completedMinutes = Math.max(1, Math.round(totalDuration / 60));
        if (task && incrementPomodoro) incrementPomodoro(task.id);
        if (logFocusMinutes) logFocusMinutes(completedMinutes);
        if (onFocusSessionComplete) {
          onFocusSessionComplete(completedMinutes, task);
        }
        if (showToast) {
          showToast(
            task
              ? `🎉 Focus session (${completedMinutes}m) completed for "${task.name}" & logged to Leaderboard!`
              : `🎉 Focus session (${completedMinutes}m) completed & logged to Leaderboard!`,
            "success",
            4000
          );
        }
      } else {
        if (showToast) {
          showToast(`🔔 Break finished! Ready to focus again?`, "info", 4000);
        }
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, modeKey, task, totalDuration, incrementPomodoro, logFocusMinutes, onFocusSessionComplete, showToast]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const progressPercent = totalDuration > 0 ? ((totalDuration - timeLeft) / totalDuration) * 100 : 0;

  const handleAddFiveMinutes = () => {
    setTimeLeft((prev) => prev + 5 * 60);
    setTotalDuration((prev) => prev + 5 * 60);
  };

  const modalContent = (
    <div
      className="modal show d-block"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)", zIndex: 1060 }}
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header border-0 pb-0 justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <RiTimerLine size={22} className="text-danger" />
              <h5 className="modal-title fw-bold mb-0">Pomodoro Focus Timer</h5>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-link text-muted p-0"
              onClick={onClose}
              aria-label="Close"
            >
              <RiCloseLine size={24} />
            </button>
          </div>

          <div className="modal-body text-center p-4">
            {task && (
              <div className="mb-3 px-3 py-2 bg-body-tertiary border rounded text-truncate">
                <span className="small text-muted d-block">Current Task</span>
                <span className="fw-semibold text-body">{task.name}</span>
                {task.pomodoros > 0 && (
                  <span className="badge bg-danger text-white ms-2">
                    🍅 {task.pomodoros} completed
                  </span>
                )}
              </div>
            )}

            {/* Mode Selector */}
            <div className="btn-group btn-group-sm mb-4" role="group">
              <button
                type="button"
                className={`btn ${modeKey === "WORK" ? "btn-danger" : "btn-outline-secondary"}`}
                onClick={() => setModeKey("WORK")}
              >
                Work (25m)
              </button>
              <button
                type="button"
                className={`btn ${modeKey === "SHORT_BREAK" ? "btn-success" : "btn-outline-secondary"}`}
                onClick={() => setModeKey("SHORT_BREAK")}
              >
                Short Break (5m)
              </button>
              <button
                type="button"
                className={`btn ${modeKey === "LONG_BREAK" ? "btn-info text-white" : "btn-outline-secondary"}`}
                onClick={() => setModeKey("LONG_BREAK")}
              >
                Long Break (15m)
              </button>
            </div>

            {/* Big Timer Display */}
            <div className="display-2 fw-bold text-main my-3 font-monospace tracking-wide">
              {formattedTime}
            </div>

            {/* Progress Bar */}
            <div className="progress mb-4" style={{ height: "6px" }}>
              <div
                className={`progress-bar bg-${activeMode.color}`}
                role="progressbar"
                style={{ width: `${progressPercent}%`, transition: "width 1s linear" }}
                aria-valuenow={progressPercent}
                aria-valuemin="0"
                aria-valuemax="100"
              />
            </div>

            {/* Controls */}
            <div className="d-flex justify-content-center align-items-center gap-3">
              <button
                type="button"
                className={`btn btn-lg ${isRunning ? "btn-warning" : "btn-primary"} px-4 d-inline-flex align-items-center gap-2 rounded-pill`}
                onClick={() => {
                  const nextRunning = !isRunning;
                  setIsRunning(nextRunning);
                  if (nextRunning && modeKey === "WORK" && autoPlayWithPomodoro && !isMusicPlaying) {
                    startMusic();
                  }
                }}
              >
                {isRunning ? (
                  <>
                    <RiPauseFill size={20} />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <RiPlayFill size={20} />
                    <span>Start Focus</span>
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                onClick={handleAddFiveMinutes}
                title="Add 5 minutes"
              >
                +5m
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                onClick={() => {
                  setIsRunning(false);
                  setTotalDuration(activeMode.duration);
                  setTimeLeft(activeMode.duration);
                }}
                title="Reset timer"
              >
                <RiRestartLine size={20} />
              </button>
            </div>

            {/* Focus Music Strip */}
            <div className="mt-4 pt-3 border-top">
              <div className="d-flex align-items-center justify-content-between gap-2">
                <div className="d-flex align-items-center gap-2 text-muted small">
                  <RiHeadphoneLine size={16} className={isMusicPlaying ? "text-primary" : ""} />
                  <span>Focus Music</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <select
                    className="form-select form-select-sm border-0 bg-body-tertiary"
                    style={{ width: "auto", maxWidth: "220px" }}
                    value={trackId}
                    onChange={(e) => selectTrack(e.target.value)}
                    aria-label="Focus music soundscape"
                  >
                    {tracks.map((track) => (
                      <option key={track.id} value={track.id}>
                        {track.name} · {track.vibe || track.category}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill px-3 ${
                      isMusicPlaying ? "btn-primary" : "btn-outline-secondary"
                    }`}
                    onClick={toggleMusic}
                  >
                    {isMusicPlaying ? "Pause" : "Play"}
                  </button>
                </div>
              </div>
              <div className="form-check form-switch text-start mt-2 mb-0 d-flex align-items-center gap-2">
                <input
                  id="pomodoro-autoplay-music"
                  className="form-check-input ms-0"
                  type="checkbox"
                  checked={autoPlayWithPomodoro}
                  onChange={(e) => setAutoPlayWithPomodoro(e.target.checked)}
                />
                <label className="form-check-label small text-muted" htmlFor="pomodoro-autoplay-music">
                  Auto-play Focus Music when starting a Work session
                </label>
              </div>
              <div className="mt-2 pt-2 border-top d-flex justify-content-between align-items-center small text-muted">
                <span>National League Standing</span>
                <span className="fw-semibold text-primary">
                  🏆 #{userRank || "-"} · {userStats.monthlyHours}h · {userStats.currentStreak}d streak
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent;
}

export default PomodoroModal;
