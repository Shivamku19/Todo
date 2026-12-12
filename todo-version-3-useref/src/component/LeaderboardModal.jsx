import { useState, useMemo } from "react";
import {
  RiCloseLine,
  RiTrophyLine,
  RiMedalLine,
  RiFireLine,
  RiMapPinLine,
  RiEditLine,
  RiTimeLine,
  RiCheckLine,
} from "react-icons/ri";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { useFocusCompetition } from "../context/focus-competition-context";
import { useToast } from "../context/toast-context";
import {
  INDIAN_STATES,
  TOTAL_MONTHLY_POOL,
  buildCountryLeaderboard,
} from "../utils/focusLeaderboard";

function LeaderboardModal({ isOpen, onClose }) {
  useEscapeKey(isOpen, onClose);

  const {
    profile,
    userStats,
    monthCountdown,
    updateProfile,
  } = useFocusCompetition();
  const { showToast } = useToast();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName || "You");
  const [draftCity, setDraftCity] = useState(profile.city || "Mumbai");
  const [draftState, setDraftState] = useState(profile.state || INDIAN_STATES[0]);
  const [draftGoal, setDraftGoal] = useState(profile.dailyGoalHours || 2);

  const leaderboard = useMemo(
    () =>
      buildCountryLeaderboard({
        userProfile: profile,
        userStats,
        sortBy: "score",
      }),
    [profile, userStats]
  );

  if (!isOpen) return null;

  const {
    podium,
    currentUserEntry,
    totalParticipants,
    percentile,
    hoursToTop3,
    scoreToTop3,
  } = leaderboard;

  const handleOpenEdit = () => {
    setDraftName(profile.displayName || "You");
    setDraftCity(profile.city || "Mumbai");
    setDraftState(profile.state || INDIAN_STATES[0]);
    setDraftGoal(profile.dailyGoalHours || 2);
    setIsEditingProfile((prev) => !prev);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      displayName: draftName.trim() || "You",
      city: draftCity.trim() || "Mumbai",
      state: draftState,
      dailyGoalHours: Number(draftGoal) || 2,
    });
    setIsEditingProfile(false);
    if (showToast) {
      showToast("Competitor profile updated on national leaderboard!", "success");
    }
  };

  const podiumStyles = [
    { border: "border-warning", bg: "bg-warning-subtle", iconClass: "text-warning", medal: "🥇" },
    { border: "border-secondary", bg: "bg-body-tertiary", iconClass: "text-secondary", medal: "🥈" },
    { border: "border-danger-subtle", bg: "bg-body-tertiary", iconClass: "text-danger", medal: "🥉" },
  ];

  return (
    <div
      className="modal show d-block"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.55)", zIndex: 1065 }}
      role="dialog"
      aria-modal="true"
      aria-label="National Focus Consistency Leaderboard"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header border-0 pb-2 justify-content-between">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <RiTrophyLine size={24} className="text-warning" />
              <div>
                <h5 className="modal-title fw-bold mb-0">
                  National Focus Consistency League
                </h5>
                <div className="small text-muted d-flex align-items-center gap-2 flex-wrap">
                  <span>{monthCountdown.monthLabel}</span>
                  <span>·</span>
                  <span className="text-primary fw-medium">
                    <RiTimeLine size={13} className="me-1" />
                    {monthCountdown.daysLeft}d {monthCountdown.hoursLeft}h until month-end payout
                  </span>
                </div>
              </div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1">
                Prize Pool: ₹{TOTAL_MONTHLY_POOL.toLocaleString("en-IN")}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-link text-muted p-0"
                onClick={onClose}
                aria-label="Close"
              >
                <RiCloseLine size={24} />
              </button>
            </div>
          </div>

          <div className="modal-body p-4 pt-2">
            {/* Top 3 Monthly Prize Podium */}
            <div className="row g-3 mb-4">
              {podium.map((entry, idx) => {
                const style = podiumStyles[idx] || podiumStyles[2];
                return (
                  <div key={entry.id} className="col-md-4">
                    <div
                      className={`p-3 rounded-3 border ${style.border} ${
                        entry.isCurrentUser ? "ring-active" : ""
                      } ${style.bg} h-100 d-flex flex-column justify-content-between`}
                    >
                      <div>
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <span className="fw-bold small">
                            {style.medal} #{entry.rank} · {entry.prize?.badge}
                          </span>
                          <span className="badge bg-success text-white fw-bold">
                            ₹{entry.prize?.amount.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div className="fw-bold fs-6 text-body text-truncate">
                          {entry.name}
                          {entry.isCurrentUser && (
                            <span className="badge bg-primary ms-2" style={{ fontSize: "0.65rem" }}>
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="small text-muted d-flex align-items-center gap-1 mb-2">
                          <RiMapPinLine size={12} />
                          <span>
                            {entry.city}, {entry.state}
                          </span>
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top small">
                        <span>
                          <strong>{entry.monthlyHours}h</strong> · {entry.activeDays}d
                        </span>
                        <span className="text-muted">
                          <RiFireLine size={13} className="text-danger me-1" />
                          {entry.longestMonthStreak}d streak
                        </span>
                        <span className="fw-bold text-primary">{entry.consistencyScore} pts</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* User National Standing Banner */}
            <div className="card border bg-body-tertiary p-3 mb-4 leaderboard-standing-card">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <div className="small text-muted text-uppercase fw-semibold">
                    Your Standing Across India
                  </div>
                  <div className="d-flex align-items-baseline gap-2 flex-wrap mt-1">
                    <span className="fs-3 fw-bold text-primary">
                      #{currentUserEntry.rank}
                    </span>
                    <span className="small text-muted">
                      of {totalParticipants} competitors · Top {percentile}%
                    </span>
                    {currentUserEntry.prize ? (
                      <span className="badge bg-success-subtle text-success-emphasis border border-success-subtle">
                        <RiMedalLine className="me-1" />
                        In Prize Zone (₹{currentUserEntry.prize.amount.toLocaleString("en-IN")})
                      </span>
                    ) : (
                      <span className="badge bg-secondary-subtle text-secondary-emphasis">
                        {scoreToTop3} pts ({hoursToTop3}h) away from #3 (₹500)
                      </span>
                    )}
                  </div>
                  <div className="small text-muted mt-1">
                    <strong>{profile.displayName}</strong> · {profile.city}, {profile.state} ·{" "}
                    Goal: {profile.dailyGoalHours}h/day
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <div className="text-center px-2">
                    <div className="fw-bold fs-5 text-body">{userStats.monthlyHours}h</div>
                    <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                      Month Hours
                    </div>
                  </div>
                  <div className="text-center px-2">
                    <div className="fw-bold fs-5 text-body">{userStats.activeDays}d</div>
                    <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                      Active Days
                    </div>
                  </div>
                  <div className="text-center px-2">
                    <div className="fw-bold fs-5 text-danger">{userStats.currentStreak}d</div>
                    <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                      Streak
                    </div>
                  </div>
                  <div className="text-center px-2">
                    <div className="fw-bold fs-5 text-primary">{userStats.consistencyScore}</div>
                    <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                      Score
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                    onClick={handleOpenEdit}
                  >
                    <RiEditLine size={14} />
                    <span>{isEditingProfile ? "Cancel" : "Edit Profile"}</span>
                  </button>
                </div>
              </div>

              {isEditingProfile && (
                <form onSubmit={handleSaveProfile} className="row g-2 mt-3 pt-3 border-top align-items-end">
                  <div className="col-sm-3">
                    <label className="form-label small text-muted mb-1">Display Name</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      maxLength={28}
                      required
                    />
                  </div>
                  <div className="col-sm-3">
                    <label className="form-label small text-muted mb-1">City</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={draftCity}
                      onChange={(e) => setDraftCity(e.target.value)}
                      maxLength={28}
                      required
                    />
                  </div>
                  <div className="col-sm-3">
                    <label className="form-label small text-muted mb-1">State / Region</label>
                    <select
                      className="form-select form-select-sm"
                      value={draftState}
                      onChange={(e) => setDraftState(e.target.value)}
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-sm-2">
                    <label className="form-label small text-muted mb-1">Daily Goal (hrs)</label>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      min="0.5"
                      max="12"
                      step="0.5"
                      value={draftGoal}
                      onChange={(e) => setDraftGoal(e.target.value)}
                    />
                  </div>
                  <div className="col-sm-1 d-grid">
                    <button type="submit" className="btn btn-sm btn-primary" title="Save profile">
                      <RiCheckLine size={16} />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="modal-footer border-0 pt-0">
            <button type="button" className="btn btn-sm btn-secondary px-4" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LeaderboardModal;
