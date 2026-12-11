import { useState, useRef, useEffect } from "react";
import {
  RiHeadphoneLine,
  RiPlayFill,
  RiPauseFill,
  RiVolumeUpLine,
  RiCheckLine,
} from "react-icons/ri";
import { useFocusMusic } from "../context/focus-music-context";

function FocusMusicPlayer() {
  const {
    isPlaying,
    trackId,
    volume,
    tracks,
    currentTrack,
    togglePlay,
    selectTrack,
    setVolume,
  } = useFocusMusic();

  const [isOpen, setIsOpen] = useState(false);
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
        title={isPlaying ? `Playing: ${currentTrack?.name}` : "Focus Music"}
        aria-label="Focus Music player"
        aria-expanded={isOpen}
      >
        <RiHeadphoneLine size={17} />
        {isPlaying && (
          <span className="d-none d-sm-inline small fw-medium">
            {currentTrack?.name}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="dropdown-menu show dropdown-menu-end shadow p-3 focus-music-popover"
          style={{ minWidth: "260px", position: "absolute", right: 0, top: "100%", zIndex: 1040 }}
        >
          <div className="d-flex align-items-center justify-content-between mb-2">
            <div>
              <div className="fw-semibold small text-body">Focus Music</div>
              <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                {isPlaying ? `Playing · ${currentTrack?.name}` : "Paused"}
              </div>
            </div>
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

          <div className="d-flex flex-column gap-1 my-2">
            {tracks.map((track) => {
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
                  <div>
                    <div className="small">{track.name}</div>
                    <div className="opacity-75" style={{ fontSize: "0.68rem" }}>
                      {track.subtitle}
                    </div>
                  </div>
                  {active && <RiCheckLine size={15} />}
                </button>
              );
            })}
          </div>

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
        </div>
      )}
    </div>
  );
}

export default FocusMusicPlayer;
