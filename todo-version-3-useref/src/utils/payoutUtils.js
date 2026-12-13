/**
 * Winner Payout & Payment Method Utilities
 * Supports UPI, Bank Transfer (IMPS/NEFT), PayPal, and Digital Gift Vouchers
 * for Monthly National Focus Consistency League prize disbursements.
 */

export const PAYOUT_METHODS = [
  {
    id: 'upi',
    label: 'UPI Instant Transfer',
    shortLabel: 'UPI',
    eta: 'Instant · ₹0 fee',
    badge: 'Recommended',
    description: 'Direct payout via GPay, PhonePe, Paytm, or BHIM UPI ID.',
  },
  {
    id: 'bank',
    label: 'Bank Transfer (IMPS / NEFT)',
    shortLabel: 'Bank Transfer',
    eta: 'Within 2 hours',
    badge: 'Direct A/C',
    description: 'Credited directly to your Indian savings or current bank account.',
  },
  {
    id: 'paypal',
    label: 'PayPal Payout',
    shortLabel: 'PayPal',
    eta: 'Same day',
    badge: 'Global',
    description: 'Receive prize money via your verified PayPal email address.',
  },
  {
    id: 'voucher',
    label: 'Gift Voucher (Amazon / Flipkart)',
    shortLabel: 'Gift Card',
    eta: 'Instant code',
    badge: 'Zero KYC',
    description: 'Instant e-Gift Card delivered straight to your email.',
  },
];

export const PAYOUT_METHOD_IDS = PAYOUT_METHODS.map((m) => m.id);

export const VOUCHER_BRANDS = [
  { id: 'amazon', label: 'Amazon Pay Gift Card' },
  { id: 'flipkart', label: 'Flipkart e-Gift Voucher' },
];

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/;
const ACCOUNT_NUM_REGEX = /^\d{9,18}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;

export function getPayoutMethodMeta(methodId) {
  return PAYOUT_METHODS.find((m) => m.id === methodId) || PAYOUT_METHODS[0];
}

function maskEmail(email = '') {
  const trimmed = String(email).trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) return trimmed;
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***${domain}`;
}

/**
 * Validates and normalizes payment details for a given payout method.
 */
export function validatePayoutDetails(method, details = {}) {
  const errors = {};
  const safeMethod = PAYOUT_METHOD_IDS.includes(method) ? method : '';
  if (!safeMethod) {
    return { valid: false, errors: { method: 'Please select a supported payout method.' }, sanitized: {} };
  }

  const accountHolderName = String(details.accountHolderName || '').trim();
  if (accountHolderName.length < 2) {
    errors.accountHolderName = 'Enter the recipient full name (at least 2 characters).';
  }

  const sanitized = { accountHolderName };

  if (safeMethod === 'upi') {
    const upiId = String(details.upiId || '').trim().toLowerCase();
    if (!UPI_REGEX.test(upiId)) {
      errors.upiId = 'Enter a valid UPI ID (e.g. name@okicici or 9876543210@ybl).';
    }
    sanitized.upiId = upiId;
  } else if (safeMethod === 'bank') {
    const bankName = String(details.bankName || '').trim();
    const accountNumber = String(details.accountNumber || '').replace(/\s+/g, '');
    const ifscCode = String(details.ifscCode || '').trim().toUpperCase();

    if (bankName.length < 2) {
      errors.bankName = 'Enter your bank name (e.g. HDFC Bank, SBI).';
    }
    if (!ACCOUNT_NUM_REGEX.test(accountNumber)) {
      errors.accountNumber = 'Account number must be 9 to 18 digits.';
    }
    if (!IFSC_REGEX.test(ifscCode)) {
      errors.ifscCode = 'Enter a valid 11-character IFSC code (e.g. HDFC0001234).';
    }

    sanitized.bankName = bankName;
    sanitized.accountNumber = accountNumber;
    sanitized.ifscCode = ifscCode;
  } else if (safeMethod === 'paypal') {
    const paypalEmail = String(details.paypalEmail || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(paypalEmail)) {
      errors.paypalEmail = 'Enter a valid PayPal email address.';
    }
    sanitized.paypalEmail = paypalEmail;
  } else if (safeMethod === 'voucher') {
    const voucherBrand = VOUCHER_BRANDS.some((b) => b.id === details.voucherBrand)
      ? details.voucherBrand
      : 'amazon';
    const deliveryEmail = String(details.deliveryEmail || '').trim().toLowerCase();
    const phone = String(details.phone || '').replace(/\D/g, '');

    if (!EMAIL_REGEX.test(deliveryEmail)) {
      errors.deliveryEmail = 'Enter a valid email address to receive the voucher code.';
    }
    if (phone && !PHONE_REGEX.test(phone)) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number or leave blank.';
    }

    sanitized.voucherBrand = voucherBrand;
    sanitized.deliveryEmail = deliveryEmail;
    sanitized.phone = phone;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}

/**
 * Produces a masked, privacy-safe summary of the payout destination.
 */
export function maskPayoutDestination(method, details = {}) {
  if (!method || !details) return 'Not configured';

  if (method === 'upi') {
    return maskEmail(details.upiId || '');
  }
  if (method === 'bank') {
    const acc = String(details.accountNumber || '');
    const last4 = acc.length >= 4 ? acc.slice(-4) : acc;
    const ifsc = details.ifscCode ? ` (${details.ifscCode})` : '';
    return `A/C •••• ${last4}${ifsc}`;
  }
  if (method === 'paypal') {
    return maskEmail(details.paypalEmail || '');
  }
  if (method === 'voucher') {
    const brandLabel = details.voucherBrand === 'flipkart' ? 'Flipkart' : 'Amazon Pay';
    return `${brandLabel} · ${maskEmail(details.deliveryEmail || '')}`;
  }
  return 'Not configured';
}

export function generatePayoutReference(monthKey = '', rank = 1, timestamp = Date.now()) {
  const cleanMonth = String(monthKey || '000000').replace(/[^0-9]/g, '').slice(0, 6) || '000000';
  const suffix = String(timestamp).slice(-4);
  return `PAY-${cleanMonth}-R${rank}-${suffix}`;
}

export function getWinnerPayoutSummary({
  currentUserEntry = null,
  payoutSettings = null,
  payoutHistory = [],
  monthKey = '',
} = {}) {
  const rank = currentUserEntry?.rank || 0;
  const projectedPrize = currentUserEntry?.prize || null;
  const isEligible = Boolean(projectedPrize && rank > 0 && rank <= 3);

  const hasConfiguredMethod = Boolean(
    payoutSettings && PAYOUT_METHOD_IDS.includes(payoutSettings.method) && payoutSettings.verified
  );
  const methodMeta = hasConfiguredMethod ? getPayoutMethodMeta(payoutSettings.method) : null;
  const maskedDestination = hasConfiguredMethod
    ? maskPayoutDestination(payoutSettings.method, payoutSettings.details)
    : '';

  const existingMonthClaim = Array.isArray(payoutHistory)
    ? payoutHistory.find((item) => item.monthKey === monthKey) || null
    : null;

  return {
    rank,
    projectedPrize,
    isEligible,
    hasConfiguredMethod,
    isVerified: Boolean(payoutSettings?.verified),
    methodMeta,
    maskedDestination,
    existingMonthClaim,
    canClaimNow: isEligible && hasConfiguredMethod && !existingMonthClaim,
  };
}
