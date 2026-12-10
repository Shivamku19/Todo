function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightText({ text = "", query = "" }) {
  const safeText = String(text || "");
  const trimmed = String(query || "").trim();

  if (!trimmed || !safeText) {
    return safeText;
  }

  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");
  const parts = safeText.split(regex);

  return parts.map((part, idx) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark key={idx} className="search-highlight px-1 rounded-1">
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export default HighlightText;
