/** Window event that puts a promo code into the /enrollment checkout (detail: { code }). */
export const ENROLL_PROMO_EVENT = "v10:promo";

/** Sent by the checkout whenever its code changes (detail: { code }, "" = none), so the bar's "Applied" stays true. */
export const ENROLL_PROMO_STATE_EVENT = "v10:promo-state";
