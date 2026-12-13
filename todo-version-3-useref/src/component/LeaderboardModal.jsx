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
  RiSearchLine,
  RiAddCircleLine,
  RiCalendarCheckLine,
  RiShieldCheckLine,
  RiLightbulbFlashLine,
  RiWallet3Line,
} from "react-icons/ri";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { useFocusCompetition } from "../context/focus-competition-context";
import { useToast } from "../context/toast-context";
import WinnerPayoutPanel from "./WinnerPayoutPanel";
import {
  INDIAN_STATES,
  MONTHLY_PRIZES,
  TOTAL_MONTHLY_POOL,
  COMPETITION_RULES,
  COMPETITION_SUGGESTIONS,
  buildCountryLeaderboard,
} from "../utils/focusLeaderboard";
import { getLocalDateString } from "../utils/dateUtils";

function LeaderboardModal({ isOpen, onClose }) {
  useEscapeKey(isOpen, onClose);

  const {
    focusHistory,
    profile,
    userStats,
    monthCountdown,
    heatmapDays,
    payoutSummary,
    logFocusMinutes,
    updateProfile,
  } = useFocusCompetition();
  const { showToast } = useToast();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName || "You");
  const [draftCity, setDraftCity] = useState(profile.city || "Mumbai");
  const [draftState, setDraftState] = useState(profile.state || INDIAN_STATES[0]);
  const [draftGoal, setDraftGoal] = useState(profile.dailyGoalHours || 2);
  const [stateFilter, setStateFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("score");
  const [customMinutes, setCustomMinutes] = useState(30);
  const [activeTab, setActiveTab] = useState("standings");

  const leaderboard = useMemo(
    () =>
      buildCountryLeaderboard({
        userProfile: profile,
        userStats,
        sortBy,
        stateFilter,
        searchQuery,
      }),
    [profile, userStats, sortBy, stateFilter, searchQuery]
  );

  if (!isOpen) return null;

  const {
    podium,
    filteredEntries,
    currentUserEntry,
    totalParticipants,
    percentile,
    hoursToTop3,
    scoreToTop3,
  } = leaderboard;

  const todayMinutes = Number(focusHistory[getLocalDateString()]) || 0;
  const dailyGoalMinutes = Math.round((profile.dailyGoalHours || 2) * 60);
  const todayGoalPct = Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100));

  const handleQuickLog = (mins) => {
    const safeMins = Math.max(5, Math.min(240, Math.round(Number(mins) || 25)));
    logFocusMinutes(safeMins);
    if (showToast) {
      showToast(`Logged +${safeMins}m focus session to your national standing!`, "success");
    }
  };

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
            {/* Navigation Tabs */}
            <ul className="nav nav-pills nav-fill gap-2 mb-3 bg-body-tertiary p-1 rounded-3">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link py-1 small fw-semibold ${
                    activeTab === "standings" ? "active" : "text-muted"
                  }`}
                  onClick={() => setActiveTab("standings")}
                >
                  National Standings & Podium
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link py-1 small fw-semibold d-inline-flex align-items-center justify-content-center gap-1 ${
                    activeTab === "payout" ? "active" : "text-muted"
                  }`}
                  onClick={() => setActiveTab("payout")}
                >
                  <RiWallet3Line size={14} />
                  <span>Payout & Payment</span>
                  {payoutSummary?.hasConfiguredMethod && (
                    <span
                      className={`badge ${
                        activeTab === "payout"
                          ? "bg-white text-primary"
                          : "bg-success-subtle text-success-emphasis"
                      }`}
                      style={{ fontSize: "0.62rem" }}
                    >
                      {payoutSummary.methodMeta?.shortLabel}
                    </span>
                  )}
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link py-1 small fw-semibold ${
                    activeTab === "rules" ? "active" : "text-muted"
                  }`}
                  onClick={() => setActiveTab("rules")}
                >
                  Rules, Rewards & Ideas
                </button>
              </li>
            </ul>

            {activeTab === "standings" ? (
              <>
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
                  <div className="d-flex align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                      onClick={handleOpenEdit}
                    >
                      <RiEditLine size={14} />
                      <span>{isEditingProfile ? "Cancel" : "Edit Profile"}</span>
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                        payoutSummary?.hasConfiguredMethod
                          ? "btn-outline-success"
                          : "btn-success"
                      }`}
                      onClick={() => setActiveTab("payout")}
                      title={
                        payoutSummary?.hasConfiguredMethod
                          ? `Verified: ${payoutSummary.maskedDestination}`
                          : "Configure winner payout method (UPI, Bank, PayPal, Voucher)"
                      }
                    >
                      <RiWallet3Line size={14} />
                      <span>
                        {payoutSummary?.hasConfiguredMethod
                          ? `${payoutSummary.methodMeta?.shortLabel} Ready`
                          : "Add Payout"}
                      </span>
                    </button>
                  </div>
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

            {/* Quick Focus Check-In & Monthly Consistency Heatmap */}
            <div className="row g-3 mb-4">
              <div className="col-lg-5">
                <div className="card border p-3 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="fw-semibold small d-flex align-items-center gap-1">
                      <RiAddCircleLine size={16} className="text-primary" />
                      Today&apos;s Focus Check-In
                    </span>
                    <span className="small text-muted">
                      {todayMinutes}m / {dailyGoalMinutes}m ({todayGoalPct}%)
                    </span>
                  </div>
                  <div className="progress mb-3" style={{ height: "6px" }}>
                    <div
                      className="progress-bar bg-success"
                      style={{ width: `${todayGoalPct}%` }}
                    />
                  </div>
                  <div className="d-flex flex-wrap gap-1 align-items-center">
                    {[25, 45, 60].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        className="btn btn-sm btn-outline-primary rounded-pill px-2 py-1"
                        onClick={() => handleQuickLog(mins)}
                      >
                        +{mins}m
                      </button>
                    ))}
                    <div className="input-group input-group-sm ms-auto" style={{ width: "130px" }}>
                      <input
                        type="number"
                        className="form-control"
                        min="5"
                        max="240"
                        step="5"
                        value={customMinutes}
                        onChange={(e) => setCustomMinutes(e.target.value)}
                        aria-label="Custom focus minutes"
                      />
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleQuickLog(customMinutes)}
                      >
                        Log
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-7">
                <div className="card border p-3 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="fw-semibold small d-flex align-items-center gap-1">
                      <RiCalendarCheckLine size={16} className="text-success" />
                      Monthly Consistency Strip (30m+ = Active Day)
                    </span>
                    <span className="small text-muted">
                      {userStats.activeDays}/{monthCountdown.currentDayOfMonth} days active
                    </span>
                  </div>
                  <div className="d-flex flex-wrap gap-1">
                    {heatmapDays.map((dayObj) => {
                      let cellClass = "heatmap-cell-inactive";
                      if (dayObj.isFuture) {
                        cellClass = "heatmap-cell-future";
                      } else if (dayObj.minutes >= dailyGoalMinutes) {
                        cellClass = "heatmap-cell-goal";
                      } else if (dayObj.isActive) {
                        cellClass = "heatmap-cell-active";
                      }
                      return (
                        <div
                          key={dayObj.dateStr}
                          className={`heatmap-day-cell ${cellClass} ${
                            dayObj.isToday ? "heatmap-cell-today" : ""
                          }`}
                          title={`${dayObj.dateStr}: ${dayObj.minutes}m (${dayObj.hours}h)`}
                        >
                          {dayObj.day}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Country-Wide Rankings Filter & Table */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <div className="btn-group btn-group-sm" role="group" aria-label="Scope filter">
                  <button
                    type="button"
                    className={`btn ${stateFilter === "ALL" ? "btn-primary" : "btn-outline-secondary"}`}
                    onClick={() => setStateFilter("ALL")}
                  >
                    All Country
                  </button>
                  <button
                    type="button"
                    className={`btn ${
                      stateFilter === profile.state ? "btn-primary" : "btn-outline-secondary"
                    }`}
                    onClick={() => setStateFilter(profile.state)}
                  >
                    My State ({profile.state})
                  </button>
                </div>

                <select
                  className="form-select form-select-sm"
                  style={{ width: "auto" }}
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  aria-label="Filter by state"
                >
                  <option value="ALL">All States</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <div className="input-group input-group-sm" style={{ width: "200px" }}>
                  <span className="input-group-text bg-transparent">
                    <RiSearchLine size={14} />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search name or city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search competitors"
                  />
                </div>

                <select
                  className="form-select form-select-sm"
                  style={{ width: "auto" }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort leaderboard"
                >
                  <option value="score">Sort: Consistency Score</option>
                  <option value="hours">Sort: Total Hours</option>
                  <option value="streak">Sort: Longest Streak</option>
                </select>
              </div>
            </div>

            <div className="table-responsive border rounded-3">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "70px" }}>Rank</th>
                    <th>Competitor</th>
                    <th>State</th>
                    <th className="text-end">Hours</th>
                    <th className="text-end">Active Days</th>
                    <th className="text-end">Streak</th>
                    <th className="text-end">Score</th>
                    <th className="text-end">Month Prize</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center text-muted py-4">
                        No competitors found for the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredEntries.map((entry) => (
                      <tr
                        key={entry.id}
                        className={entry.isCurrentUser ? "table-primary fw-semibold" : ""}
                      >
                        <td>
                          <span className="fw-bold">
                            {entry.rank === 1 && "🥇 "}
                            {entry.rank === 2 && "🥈 "}
                            {entry.rank === 3 && "🥉 "}
                            #{entry.rank}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <span>{entry.name}</span>
                            {entry.isCurrentUser && (
                              <span className="badge bg-primary" style={{ fontSize: "0.62rem" }}>
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.7rem" }}>
                            {entry.city}
                          </div>
                        </td>
                        <td>{entry.state}</td>
                        <td className="text-end">{entry.monthlyHours}h</td>
                        <td className="text-end">{entry.activeDays}d</td>
                        <td className="text-end">{entry.longestMonthStreak}d</td>
                        <td className="text-end fw-bold text-primary">{entry.consistencyScore}</td>
                        <td className="text-end">
                          {entry.prize ? (
                            <span className="badge bg-success-subtle text-success-emphasis border border-success-subtle">
                              ₹{entry.prize.amount.toLocaleString("en-IN")}
                            </span>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
              </>
            ) : activeTab === "payout" ? (
              <WinnerPayoutPanel scoreToTop3={scoreToTop3} hoursToTop3={hoursToTop3} />
            ) : (
              <div className="d-flex flex-column gap-3">
                <div className="card border bg-body-tertiary p-3">
                  <h6 className="fw-bold mb-2 d-flex align-items-center gap-2">
                    <RiTrophyLine size={18} className="text-warning" />
                    Monthly Cash Prize Breakdown
                  </h6>
                  <div className="row g-2">
                    {MONTHLY_PRIZES.map((prize) => (
                      <div key={prize.rank} className="col-sm-4">
                        <div className="p-2 rounded bg-body border text-center">
                          <div className="small text-muted">{prize.label}</div>
                          <div className="fs-5 fw-bold text-success">
                            {prize.currency}{prize.amount.toLocaleString("en-IN")}
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                            {prize.badge}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card border bg-body-tertiary p-3">
                  <h6 className="fw-bold mb-2 d-flex align-items-center gap-2">
                    <RiShieldCheckLine size={18} className="text-primary" />
                    Fair-Play & Consistency Rules
                  </h6>
                  <ul className="mb-0 small text-secondary d-flex flex-column gap-1 ps-3">
                    {COMPETITION_RULES.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>

                <div className="card border bg-body-tertiary p-3">
                  <h6 className="fw-bold mb-2 d-flex align-items-center gap-2">
                    <RiLightbulbFlashLine size={18} className="text-warning" />
                    Suggested Live Competition Upgrades
                  </h6>
                  <div className="row g-2">
                    {COMPETITION_SUGGESTIONS.map((item) => (
                      <div key={item.title} className="col-md-6">
                        <div className="p-2 rounded bg-body border h-100">
                          <div className="fw-semibold small text-body mb-1">{item.title}</div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                            {item.description}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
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
