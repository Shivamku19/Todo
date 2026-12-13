import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PAYOUT_METHODS,
  PAYOUT_METHOD_IDS,
  validatePayoutDetails,
  maskPayoutDestination,
  generatePayoutReference,
  getWinnerPayoutSummary,
} from '../src/utils/payoutUtils.js';

describe('payoutUtils', () => {
  it('exposes all four supported payout methods', () => {
    assert.equal(PAYOUT_METHODS.length, 4);
    assert.deepEqual(PAYOUT_METHOD_IDS, ['upi', 'bank', 'paypal', 'voucher']);
  });

  it('validates and normalizes UPI payout details', () => {
    const bad = validatePayoutDetails('upi', { accountHolderName: 'A', upiId: 'invalid-upi' });
    assert.equal(bad.valid, false);
    assert.ok(bad.errors.accountHolderName);
    assert.ok(bad.errors.upiId);

    const good = validatePayoutDetails('upi', {
      accountHolderName: '  Shivam Kumar ',
      upiId: 'Shivam.Focus@OKICICI',
    });
    assert.equal(good.valid, true);
    assert.equal(good.sanitized.accountHolderName, 'Shivam Kumar');
    assert.equal(good.sanitized.upiId, 'shivam.focus@okicici');
    assert.equal(maskPayoutDestination('upi', good.sanitized), 'sh***@okicici');
  });

  it('validates IMPS/NEFT bank transfer account number and IFSC code', () => {
    const bad = validatePayoutDetails('bank', {
      accountHolderName: 'Riya',
      bankName: 'HDFC',
      accountNumber: '1234',
      ifscCode: 'INVALID',
    });
    assert.equal(bad.valid, false);
    assert.ok(bad.errors.accountNumber);
    assert.ok(bad.errors.ifscCode);

    const good = validatePayoutDetails('bank', {
      accountHolderName: 'Riya Sharma',
      bankName: 'HDFC Bank',
      accountNumber: '50100234567890',
      ifscCode: 'hdfc0001234',
    });
    assert.equal(good.valid, true);
    assert.equal(good.sanitized.ifscCode, 'HDFC0001234');
    assert.equal(maskPayoutDestination('bank', good.sanitized), 'A/C •••• 7890 (HDFC0001234)');
  });

  it('validates PayPal and Gift Voucher payout methods', () => {
    const paypalBad = validatePayoutDetails('paypal', {
      accountHolderName: 'Kabir',
      paypalEmail: 'not-an-email',
    });
    assert.equal(paypalBad.valid, false);
    assert.ok(paypalBad.errors.paypalEmail);

    const paypalGood = validatePayoutDetails('paypal', {
      accountHolderName: 'Kabir Mehta',
      paypalEmail: 'Kabir@Example.com',
    });
    assert.equal(paypalGood.valid, true);
    assert.equal(maskPayoutDestination('paypal', paypalGood.sanitized), 'ka***@example.com');

    const voucherGood = validatePayoutDetails('voucher', {
      accountHolderName: 'Ananya Verma',
      voucherBrand: 'flipkart',
      deliveryEmail: 'ananya@domain.in',
      phone: '9876543210',
    });
    assert.equal(voucherGood.valid, true);
    assert.equal(
      maskPayoutDestination('voucher', voucherGood.sanitized),
      'Flipkart · an***@domain.in'
    );
  });

  it('computes winner payout eligibility, reference IDs, and duplicate-claim guard', () => {
    const ref = generatePayoutReference('2026-12', 1, 1700000123456);
    assert.equal(ref, 'PAY-202612-R1-3456');

    const verifiedUpi = {
      method: 'upi',
      verified: true,
      details: { accountHolderName: 'Shivam', upiId: 'shivam@oksbi' },
    };

    const nonWinner = getWinnerPayoutSummary({
      currentUserEntry: { rank: 6, prize: null },
      payoutSettings: verifiedUpi,
      payoutHistory: [],
      monthKey: '2026-12',
    });
    assert.equal(nonWinner.isEligible, false);
    assert.equal(nonWinner.canClaimNow, false);

    const winnerReady = getWinnerPayoutSummary({
      currentUserEntry: { rank: 1, prize: { rank: 1, amount: 1500, currency: '₹' } },
      payoutSettings: verifiedUpi,
      payoutHistory: [],
      monthKey: '2026-12',
    });
    assert.equal(winnerReady.isEligible, true);
    assert.equal(winnerReady.canClaimNow, true);

    const alreadyClaimed = getWinnerPayoutSummary({
      currentUserEntry: { rank: 1, prize: { rank: 1, amount: 1500, currency: '₹' } },
      payoutSettings: verifiedUpi,
      payoutHistory: [{ id: ref, monthKey: '2026-12' }],
      monthKey: '2026-12',
    });
    assert.equal(alreadyClaimed.canClaimNow, false);
    assert.equal(alreadyClaimed.existingMonthClaim?.id, ref);
  });
});
