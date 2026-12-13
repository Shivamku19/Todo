import { useState, useRef, useEffect } from "react";
import {
  RiHeadphoneLine,
  RiPlayFill,
  RiPauseFill,
  RiSkipForwardFill,
  RiVolumeUpLine,
  RiCheckLine,
  RiTimerLine,
  RiSoundModuleLine,
} from "react-icons/ri";
import { useFocusMusic } from "../context/focus-music-context";
import { FOCUS_TRACK_CATEGORIES, SLEEP_TIMER_OPTIONS } from "../utils/focusMusic";

function formatSleepCountdown(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function FocusMusicPlayer() {
  const {
    isPlaying,
    trackId,
    volume,
    tracks,
    currentTrack,
    layerTracks,
    layerTrackId,
    isLayerEnabled,
    layerVolume,
    sleepTimerMinutes,
    sleepRemainingSeconds,
    togglePlay,
    selectTrack,
    nextTrack,
    setVolume,
    toggleLayer,
    selectLayerTrack,
    setLayerVolume,
    setSleepTimer,
  } = useFocusMusic();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const visibleTracks =
    selectedCategory === "All"
      ? tracks
      : tracks.filter((t) => t.category === selectedCategory);

  return (
    <div className="position-relative" ref={containerRef}>
      <button
        type="button"
        className={`btn btn-sm d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill header-icon-btn ${
          isPlaying
            ? "bg-primary-subtle text-primary border border-primary-subtle"
            : "btn-link text-decoration-none text-secondary"
        }`}
        onClick={() => setIsOpen((prev) => !prev)}
        title={isPlaying ? `Playing: ${currentTrack?.name}` : "Focus Music Studio"}
        aria-label="Focus Music player"
        aria-expanded={isOpen}
      >
        {isPlaying ? (
          <span className="music-eq-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        ) : (
          <RiHeadphoneLine size={17} />
        )}
        {isPlaying && (
          <span className="d-none d-sm-inline small fw-medium">
            {currentTrack?.name}
            {sleepRemainingSeconds > 0 ? ` · ${formatSleepCountdown(sleepRemainingSeconds)}` : ""}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="dropdown-menu show dropdown-menu-end shadow-lg p-3 focus-music-popover"
          style={{ minWidth: "335px", position: "absolute", right: 0, top: "100%", zIndex: 1040 }}
        >
          <div className="d-flex align-items-center justify-content-between mb-2">
            <div>
              <div className="fw-semibold small text-body">Focus Soundscapes</div>
              <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                {isPlaying
                  ? `Playing · ${currentTrack?.name}${currentTrack?.tempoLabel ? ` (${currentTrack.tempoLabel})` : ""}${isLayerEnabled ? " + Layer" : ""}`
                  : "Paused · 11 distinct Web Audio tracks"}
              </div>
            </div>
            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                onClick={nextTrack}
                title="Next track"
                aria-label="Next focus track"
              >
                <RiSkipForwardFill size={14} />
              </button>
              <button
                type="button"
                className={`btn btn-sm rounded-circle p-2 d-inline-flex align-items-center justify-content-center ${
                  isPlaying ? "btn-primary" : "btn-outline-primary"
                }`}
                onClick={togglePlay}
                title={isPlaying ? "Pause focus music" : "Play focus music"}
                aria-label={isPlaying ? "Pause focus music" : "Play focus music"}
              >
                {isPlaying ? <RiPauseFill size={16} /> : <RiPlayFill size={16} />}
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="d-flex gap-1 mb-2 flex-wrap">
            {FOCUS_TRACK_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm py-0 px-2 rounded-pill border-0 ${
                  selectedCategory === cat
                    ? "bg-primary text-white"
                    : "filter-pill-inactive"
                }`}
                style={{ fontSize: "0.7rem" }}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Track List */}
          <div className="d-flex flex-column gap-1 my-2" style={{ maxHeight: "235px", overflowY: "auto" }}>
            {visibleTracks.map((track) => {
              const active = track.id === trackId;
              return (
                <button
                  key={track.id}
                  type="button"
                  className={`btn btn-sm text-start d-flex align-items-center justify-content-between px-2 py-1 rounded-2 border-0 ${
                    active ? "bg-primary-subtle text-primary fw-medium" : "filter-pill-inactive"
                  }`}
                  onClick={() => {
                    selectTrack(track.id);
                    if (!isPlaying) togglePlay();
                  }}
                >
                  <div className="min-w-0 pe-2">
                    <div className="small d-flex align-items-center gap-1 flex-wrap">
                      <span>{track.name}</span>
                      <span
                        className="badge bg-body-secondary text-muted fw-normal"
                        style={{ fontSize: "0.6rem" }}
                      >
                        {track.category}
                      </span>
                      {track.tempoLabel && (
                        <span
                          className="badge bg-primary-subtle text-primary fw-normal"
                          style={{ fontSize: "0.58rem" }}
                        >
                          {track.tempoLabel}
                        </span>
                      )}
                    </div>
                    <div className="opacity-75 text-truncate" style={{ fontSize: "0.68rem" }}>
                      {track.subtitle}
                    </div>
                  </div>
                  {active && <RiCheckLine size={15} className="flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Primary Volume */}
          <div className="d-flex align-items-center gap-2 pt-2 mt-2 border-top">
            <RiVolumeUpLine size={15} className="text-muted flex-shrink-0" />
            <input
              type="range"
              className="form-range flex-grow-1"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Focus music volume"
            />
            <span className="small text-muted" style={{ minWidth: "32px", textAlign: "right" }}>
              {Math.round(volume * 100)}%
            </span>
          </div>

          {/* Ambient Dual-Layer Mixer */}
          <div className="pt-2 mt-2 border-top">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label
                htmlFor="focus-layer-toggle"
                className="small text-muted d-flex align-items-center gap-1 mb-0 cursor-pointer"
              >
                <RiSoundModuleLine size={14} />
                <span>Ambient Layer Mix</span>
              </label>
              <div className="form-check form-switch mb-0">
                <input
                  id="focus-layer-toggle"
                  className="form-check-input"
                  type="checkbox"
                  checked={isLayerEnabled}
                  onChange={toggleLayer}
                />
              </div>
            </div>
            {isLayerEnabled && (
              <div className="d-flex flex-column gap-1 mt-1 bg-body-tertiary p-2 rounded-2">
                <select
                  className="form-select form-select-sm border-0 bg-body"
                  value={layerTrackId}
                  onChange={(e) => selectLayerTrack(e.target.value)}
                  aria-label="Ambient layer sound"
                >
                  {layerTracks.map((lt) => (
                    <option key={lt.id} value={lt.id} disabled={lt.id === trackId}>
                      + {lt.name}{lt.id === trackId ? " (Main)" : ""}
                    </option>
                  ))}
                </select>
                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted" style={{ fontSize: "0.68rem" }}>
                    Mix
                  </span>
                  <input
                    type="range"
                    className="form-range flex-grow-1"
                    min="0"
                    max="1"
                    step="0.05"
                    value={layerVolume}
                    onChange={(e) => setLayerVolume(Number(e.target.value))}
                    aria-label="Ambient layer volume"
                  />
                  <span className="text-muted" style={{ fontSize: "0.68rem", minWidth: "28px", textAlign: "right" }}>
                    {Math.round(layerVolume * 100)}%
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Sleep / Auto-stop Timer */}
          <div className="pt-2 mt-2 border-top d-flex align-items-center justify-content-between gap-2">
            <span className="small text-muted d-flex align-items-center gap-1">
              <RiTimerLine size={14} />
              <span>Auto-stop</span>
            </span>
            <div className="d-flex gap-1">
              {SLEEP_TIMER_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  className={`btn btn-sm py-0 px-2 rounded-pill border-0 ${
                    sleepTimerMinutes === mins
                      ? "bg-primary-subtle text-primary fw-semibold"
                      : "filter-pill-inactive"
                  }`}
                  style={{ fontSize: "0.68rem" }}
                  onClick={() => setSleepTimer(mins)}
                >
                  {mins === 0 ? "Off" : `${mins}m`}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FocusMusicPlayer;
