
import { useState } from "react";
import {
  RiSunLine,
  RiMoonClearLine,
  RiKeyboardLine,
  RiVolumeUpLine,
  RiVolumeMuteLine,
  RiCommandLine,
} from "react-icons/ri";
import { useTheme } from "../context/theme-context";
import { isSoundEnabled, setSoundEnabled } from "../utils/soundEffects";

function Header({ onOpenShortcuts, onOpenCommandPalette }) {
  const { theme, toggleTheme } = useTheme();
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  const handleToggleSound = () => {
    const nextState = !soundOn;
    setSoundOn(nextState);
    setSoundEnabled(nextState);
  };

  return (
    <header className="d-flex align-items-center justify-content-between mb-4">
      <div className="flex-grow-1 text-center">
        <h1 className="head mb-0">TODO APP</h1>
      </div>
      <div className="d-flex align-items-center gap-2">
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
  );
}

export default Header;
