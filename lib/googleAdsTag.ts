/**
 * Google Ads tag for the Train 321 Ads account.
 *
 * Both values are public — they are printed in the page source of any site
 * that runs Google Ads — so they live in code rather than in a server
 * setting. The env overrides exist only so a different account can be
 * pointed at without a code change.
 *
 * GOOGLE_ADS_PURCHASE_SEND_TO is the "Train321 purchase (Google Ads tag)"
 * conversion action. Google Ads counts a sale against a keyword only when
 * this fires in the browser that clicked the ad, which is what lets the
 * account see sales per keyword instead of waiting on the GA4 import.
 */
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-18586557458";

const PURCHASE_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL || "hp0fCI_oqMkdEJK44Z5F";

export const GOOGLE_ADS_PURCHASE_SEND_TO = `${GOOGLE_ADS_ID}/${PURCHASE_LABEL}`;
