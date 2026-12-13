import { useState } from "react";
import {
  RiSmartphoneLine,
  RiBankLine,
  RiGlobalLine,
  RiGiftLine,
  RiShieldCheckLine,
  RiCheckLine,
  RiEditLine,
  RiDeleteBin5Line,
  RiTrophyLine,
  RiTimeLine,
  RiWallet3Line,
  RiCheckboxCircleFill,
} from "react-icons/ri";
import { useFocusCompetition } from "../context/focus-competition-context";
import { useToast } from "../context/toast-context";
import { PAYOUT_METHODS, VOUCHER_BRANDS } from "../utils/payoutUtils";

const METHOD_ICONS = {
  upi: RiSmartphoneLine,
  bank: RiBankLine,
  paypal: RiGlobalLine,
  voucher: RiGiftLine,
};

function buildInitialForm(payoutSettings, profile) {
  const details = payoutSettings?.details || {};
  return {
    accountHolderName: details.accountHolderName || (profile?.displayName !== "You" ? profile?.displayName : "") || "",
    upiId: details.upiId || "",
    bankName: details.bankName || "",
    accountNumber: details.accountNumber || "",
    ifscCode: details.ifscCode || "",
    paypalEmail: details.paypalEmail || "",
    voucherBrand: details.voucherBrand || "amazon",
    deliveryEmail: details.deliveryEmail || "",
    phone: details.phone || "",
  };
}

function WinnerPayoutPanel({ scoreToTop3 = 0, hoursToTop3 = 0 }) {
  const {
    profile,
    monthCountdown,
    payoutSettings,
    payoutHistory,
    payoutSummary,
    savePayoutSettings,
    clearPayoutSettings,
    claimMonthlyPayout,
  } = useFocusCompetition();
  const { showToast } = useToast();

  const [selectedMethod, setSelectedMethod] = useState(payoutSettings?.method || "upi");
  const [formValues, setFormValues] = useState(() => buildInitialForm(payoutSettings, profile));
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(() => !payoutSettings?.verified);

  const handleSelectMethod = (methodId) => {
    setSelectedMethod(methodId);
    setErrors({});
    if (!isEditing) setIsEditing(true);
  };

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const res = savePayoutSettings(selectedMethod, formValues);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setIsEditing(false);
    if (showToast) {
      showToast("Winner payout method saved and verified!", "success");
    }
  };

  const handleRemove = () => {
    clearPayoutSettings();
    setFormValues(buildInitialForm(null, profile));
    setErrors({});
    setIsEditing(true);
    if (showToast) {
      showToast("Payout method removed.", "info");
    }
  };

  const handleClaim = () => {
    const res = claimMonthlyPayout();
    if (!res.success) {
      if (showToast) showToast(res.message, "warning");
      return;
    }
    if (showToast) {
      showToast(
        `Payout ${res.record.id} scheduled for ${res.record.currency}${res.record.amount.toLocaleString("en-IN")}!`,
        "success",
        4500
      );
    }
  };

  return (
    <div className="d-flex flex-column gap-3">
      {/* Prize Eligibility & Disbursement Banner */}
      <div
        className={`card border p-3 ${
          payoutSummary.isEligible ? "bg-success-subtle border-success-subtle" : "bg-body-tertiary"
        }`}
      >
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <RiTrophyLine
                size={18}
                className={payoutSummary.isEligible ? "text-success" : "text-warning"}
              />
              <span className="fw-bold small text-body">
                {payoutSummary.isEligible
                  ? `You're in Rank #${payoutSummary.rank} · Eligible for ${payoutSummary.projectedPrize.currency}${payoutSummary.projectedPrize.amount.toLocaleString("en-IN")} Prize`
                  : `Current Rank #${payoutSummary.rank} · Pre-configure Your Winner Payout`}
              </span>
            </div>
            <div className="small text-muted d-flex align-items-center gap-2 flex-wrap">
              <span className="d-inline-flex align-items-center gap-1">
                <RiTimeLine size={13} />
                Month-end payout in {monthCountdown.daysLeft}d {monthCountdown.hoursLeft}h
              </span>
              {!payoutSummary.isEligible && (
                <span>
                  · Need {scoreToTop3} pts ({hoursToTop3}h) to enter Top 3 prize zone (₹500–₹1,500)
                </span>
              )}
            </div>
          </div>

          <div>
            {payoutSummary.existingMonthClaim ? (
              <span className="badge bg-success text-white px-3 py-2 d-inline-flex align-items-center gap-1">
                <RiCheckboxCircleFill size={14} />
                Payout Scheduled · {payoutSummary.existingMonthClaim.id}
              </span>
            ) : payoutSummary.isEligible ? (
              <button
                type="button"
                className="btn btn-sm btn-success fw-semibold px-3 d-inline-flex align-items-center gap-1"
                disabled={!payoutSummary.hasConfiguredMethod}
                onClick={handleClaim}
              >
                <RiWallet3Line size={15} />
                <span>
                  {payoutSummary.hasConfiguredMethod
                    ? `Claim ${payoutSummary.projectedPrize.currency}${payoutSummary.projectedPrize.amount.toLocaleString("en-IN")} Payout`
                    : "Save Payment Method Below"}
                </span>
              </button>
            ) : (
              <span
                className={`badge px-2 py-1 ${
                  payoutSummary.hasConfiguredMethod
                    ? "bg-primary-subtle text-primary border border-primary-subtle"
                    : "bg-secondary-subtle text-secondary"
                }`}
              >
                {payoutSummary.hasConfiguredMethod ? "Payout Ready" : "No Method Saved"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Saved Method Summary Card */}
      {payoutSettings?.verified && !isEditing && (
        <div className="card border p-3 bg-body">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-center gap-3">
              <div className="p-2 rounded-3 bg-primary-subtle text-primary">
                {(() => {
                  const Icon = METHOD_ICONS[payoutSettings.method] || RiWallet3Line;
                  return <Icon size={22} />;
                })()}
              </div>
              <div>
                <div className="d-flex align-items-center gap-2">
                  <span className="fw-bold small text-body">
                    {payoutSummary.methodMeta?.label}
                  </span>
                  <span className="badge bg-success-subtle text-success-emphasis border border-success-subtle">
                    <RiShieldCheckLine size={12} className="me-1" />
                    Verified
                  </span>
                </div>
                <div className="small text-muted">
                  {payoutSettings.details.accountHolderName} ·{" "}
                  <span className="fw-medium text-body">{payoutSummary.maskedDestination}</span>
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                onClick={() => {
                  setSelectedMethod(payoutSettings.method);
                  setFormValues(buildInitialForm(payoutSettings, profile));
                  setIsEditing(true);
                }}
              >
                <RiEditLine size={14} />
                <span>Change Method</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                onClick={handleRemove}
                aria-label="Remove payout method"
              >
                <RiDeleteBin5Line size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Method Picker + Configuration Form */}
      {isEditing && (
        <div className="card border p-3 bg-body-tertiary">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <h6 className="fw-bold mb-0 small text-uppercase text-muted">
              1. Choose Winner Payout Method
            </h6>
            {payoutSettings?.verified && (
              <button
                type="button"
                className="btn btn-sm btn-link text-muted p-0 text-decoration-none"
                onClick={() => {
                  setErrors({});
                  setIsEditing(false);
                }}
              >
                Cancel
              </button>
            )}
          </div>

          <div className="row g-2 mb-3">
            {PAYOUT_METHODS.map((method) => {
              const Icon = METHOD_ICONS[method.id] || RiWallet3Line;
              const active = selectedMethod === method.id;
              return (
                <div key={method.id} className="col-sm-6 col-lg-3">
                  <button
                    type="button"
                    className={`w-100 h-100 text-start p-2 rounded-3 border bg-body d-flex flex-column justify-content-between ${
                      active ? "border-primary ring-active" : ""
                    }`}
                    onClick={() => handleSelectMethod(method.id)}
                  >
                    <div>
                      <div className="d-flex align-items-center justify-content-between mb-1">
                        <Icon size={18} className={active ? "text-primary" : "text-muted"} />
                        <span
                          className={`badge ${
                            active
                              ? "bg-primary text-white"
                              : "bg-body-secondary text-muted"
                          }`}
                          style={{ fontSize: "0.6rem" }}
                        >
                          {method.badge}
                        </span>
                      </div>
                      <div className="fw-semibold small text-body">{method.shortLabel}</div>
                      <div className="text-muted" style={{ fontSize: "0.7rem" }}>
                        {method.eta}
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          <h6 className="fw-bold mb-2 small text-uppercase text-muted">
            2. Enter {PAYOUT_METHODS.find((m) => m.id === selectedMethod)?.shortLabel} Details
          </h6>

          <form onSubmit={handleSave} className="row g-2" noValidate>
            <div className="col-md-6">
              <label className="form-label small text-muted mb-1">
                Account / Recipient Full Name
              </label>
              <input
                type="text"
                className={`form-control form-control-sm ${
                  errors.accountHolderName ? "is-invalid" : ""
                }`}
                placeholder="e.g. Shivam Kumar"
                value={formValues.accountHolderName}
                onChange={(e) => handleFieldChange("accountHolderName", e.target.value)}
              />
              {errors.accountHolderName && (
                <div className="invalid-feedback">{errors.accountHolderName}</div>
              )}
            </div>

            {selectedMethod === "upi" && (
              <div className="col-md-6">
                <label className="form-label small text-muted mb-1">UPI ID (VPA)</label>
                <input
                  type="text"
                  className={`form-control form-control-sm ${errors.upiId ? "is-invalid" : ""}`}
                  placeholder="e.g. shivam@okicici"
                  value={formValues.upiId}
                  onChange={(e) => handleFieldChange("upiId", e.target.value)}
                />
                {errors.upiId && <div className="invalid-feedback">{errors.upiId}</div>}
              </div>
            )}

            {selectedMethod === "bank" && (
              <>
                <div className="col-md-6">
                  <label className="form-label small text-muted mb-1">Bank Name</label>
                  <input
                    type="text"
                    className={`form-control form-control-sm ${
                      errors.bankName ? "is-invalid" : ""
                    }`}
                    placeholder="e.g. HDFC Bank / SBI"
                    value={formValues.bankName}
                    onChange={(e) => handleFieldChange("bankName", e.target.value)}
                  />
                  {errors.bankName && <div className="invalid-feedback">{errors.bankName}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-muted mb-1">Account Number</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={`form-control form-control-sm ${
                      errors.accountNumber ? "is-invalid" : ""
                    }`}
                    placeholder="9–18 digit account number"
                    value={formValues.accountNumber}
                    onChange={(e) => handleFieldChange("accountNumber", e.target.value)}
                  />
                  {errors.accountNumber && (
                    <div className="invalid-feedback">{errors.accountNumber}</div>
                  )}
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-muted mb-1">IFSC Code</label>
                  <input
                    type="text"
                    className={`form-control form-control-sm text-uppercase ${
                      errors.ifscCode ? "is-invalid" : ""
                    }`}
                    placeholder="e.g. HDFC0001234"
                    maxLength={11}
                    value={formValues.ifscCode}
                    onChange={(e) => handleFieldChange("ifscCode", e.target.value.toUpperCase())}
                  />
                  {errors.ifscCode && <div className="invalid-feedback">{errors.ifscCode}</div>}
                </div>
              </>
            )}

            {selectedMethod === "paypal" && (
              <div className="col-md-6">
                <label className="form-label small text-muted mb-1">PayPal Email</label>
                <input
                  type="email"
                  className={`form-control form-control-sm ${
                    errors.paypalEmail ? "is-invalid" : ""
                  }`}
                  placeholder="you@example.com"
                  value={formValues.paypalEmail}
                  onChange={(e) => handleFieldChange("paypalEmail", e.target.value)}
                />
                {errors.paypalEmail && (
                  <div className="invalid-feedback">{errors.paypalEmail}</div>
                )}
              </div>
            )}

            {selectedMethod === "voucher" && (
              <>
                <div className="col-md-6">
                  <label className="form-label small text-muted mb-1">Voucher Brand</label>
                  <select
                    className="form-select form-select-sm"
                    value={formValues.voucherBrand}
                    onChange={(e) => handleFieldChange("voucherBrand", e.target.value)}
                  >
                    {VOUCHER_BRANDS.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-muted mb-1">Delivery Email</label>
                  <input
                    type="email"
                    className={`form-control form-control-sm ${
                      errors.deliveryEmail ? "is-invalid" : ""
                    }`}
                    placeholder="you@example.com"
                    value={formValues.deliveryEmail}
                    onChange={(e) => handleFieldChange("deliveryEmail", e.target.value)}
                  />
                  {errors.deliveryEmail && (
                    <div className="invalid-feedback">{errors.deliveryEmail}</div>
                  )}
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-muted mb-1">
                    SMS Mobile Number (optional)
                  </label>
                  <input
                    type="tel"
                    className={`form-control form-control-sm ${errors.phone ? "is-invalid" : ""}`}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={formValues.phone}
                    onChange={(e) => handleFieldChange("phone", e.target.value)}
                  />
                  {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                </div>
              </>
            )}

            <div className="col-12 d-flex align-items-center justify-content-between pt-2">
              <span className="text-muted" style={{ fontSize: "0.72rem" }}>
                Stored locally & masked on receipts. Used only when you finish in Top 3.
              </span>
              <button
                type="submit"
                className="btn btn-sm btn-primary px-3 d-inline-flex align-items-center gap-1"
              >
                <RiCheckLine size={15} />
                <span>Save & Verify Payout Method</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payout History & Scheduled Disbursements */}
      <div className="card border bg-body-tertiary p-3">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <h6 className="fw-bold mb-0 small d-flex align-items-center gap-2">
            <RiWallet3Line size={16} className="text-primary" />
            Winner Payout Receipts & History
          </h6>
          <span className="badge bg-body-secondary text-muted">
            {payoutHistory.length} {payoutHistory.length === 1 ? "record" : "records"}
          </span>
        </div>

        {payoutHistory.length === 0 ? (
          <p className="small text-muted mb-0">
            No payouts claimed yet. Finish in the national Top 3 (₹1,500 / ₹1,000 / ₹500) with a
            verified payment method to claim your monthly reward.
          </p>
        ) : (
          <div className="table-responsive border rounded-2 bg-body">
            <table className="table table-sm align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Ref ID</th>
                  <th>Cycle</th>
                  <th>Rank</th>
                  <th>Method & Destination</th>
                  <th className="text-end">Amount</th>
                  <th className="text-end">Status</th>
                </tr>
              </thead>
              <tbody>
                {payoutHistory.map((item) => (
                  <tr key={item.id}>
                    <td className="font-monospace fw-medium">{item.id}</td>
                    <td>{item.monthLabel}</td>
                    <td>#{item.rank}</td>
                    <td>
                      <span className="fw-medium">{item.methodLabel}</span>{" "}
                      <span className="text-muted">· {item.destination}</span>
                    </td>
                    <td className="text-end fw-bold text-success">
                      {item.currency}
                      {Number(item.amount).toLocaleString("en-IN")}
                    </td>
                    <td className="text-end">
                      <span className="badge bg-success-subtle text-success-emphasis border border-success-subtle">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default WinnerPayoutPanel;
