"use client";

import { useEffect, useState } from "react";
import { adPromoFor, readUrlPromo, rememberAdPromo } from "@/lib/adPromo";

type Props = {
  courseId: number;
  /** The course's normal price, straight from the LMS. */
  listPrice: number;
  isSeatBased: boolean;
};

const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

/**
 * The price on a course page's first screen.
 *
 * Everyone sees the normal price. A visitor who arrives from an ad link with
 * ?promo=CODE sees the price the LMS quotes for that code instead, with the
 * normal price struck through — the same figure the checkout will charge once
 * the Enroll button applies the code (see lib/adPromo.ts).
 *
 * The page itself is prerendered, so the ad price can only be worked out in
 * the browser. To keep an ad visitor from seeing the normal price for a
 * moment first, the page injects a style rule before paint when the URL
 * carries a code, holding the amount back until this row is `is-ready`.
 */
export default function CoursePrice({ courseId, listPrice, isSeatBased }: Props) {
  const [adPrice, setAdPrice] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const code = readUrlPromo() || adPromoFor(courseId);
    if (!code) {
      setReady(true);
      return;
    }
    let cancelled = false;
    // Never leave the amount hidden: if the LMS is slow, show the normal price.
    const giveUp = setTimeout(() => !cancelled && setReady(true), 4000);
    (async () => {
      try {
        const res = await fetch("/api/enroll/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lines: [{ id: courseId, users: 1, isSeatBased }],
            promoCode: code,
            audience: "individual",
            employees: 1,
            locations: 1
          })
        });
        const data = await res.json();
        if (cancelled) return;
        const due = Number(data?.dueToday);
        if (res.ok && data?.promo && Number.isFinite(due) && due > 0 && due < listPrice) {
          rememberAdPromo(code, courseId);
          setAdPrice(due);
        }
      } catch {
        /* no ad price: the normal price stands */
      } finally {
        clearTimeout(giveUp);
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(giveUp);
    };
  }, [courseId, listPrice, isSeatBased]);

  return (
    <p className={`t321-mkt-course__price${ready ? " is-ready" : ""}`}>
      <span className="t321-mkt-course__price-amount">
        <strong>{money(adPrice ?? listPrice)}</strong>
        {adPrice !== null && (
          <>
            <span className="t321-sr-only">Regular price</span>
            <s>{money(listPrice)}</s>
            <em>Online price</em>
          </>
        )}
      </span>
      <span className="t321-mkt-course__price-note">One-time payment</span>
    </p>
  );
}
