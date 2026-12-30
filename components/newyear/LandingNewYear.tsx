"use client";

// New Year on the two pages with a checkout, /enrollment and /california-rbs —
// with ?event=newyear only (each page decides on the server). The night scene is
// placed in each hero by the page; the rest is attached from outside, so the
// checkout markup is not changed. Click-through, hidden from assistive tech.

import { AttachAll } from "@/components/v5/HomeHoliday";
import { BandFireworks, Ribbons } from "./pieces";
import "./newyear.css";

export function EnrollNewYearPieces() {
  return (
    <>
      <AttachAll to=".v10--ny .v10-section--ribbons">
        <Ribbons />
      </AttachAll>
      <AttachAll to=".v10--ny .v10-closer">
        <BandFireworks />
      </AttachAll>
    </>
  );
}

export function RbsNewYearPieces() {
  return (
    <AttachAll to=".rbs--ny .rbs-how">
      <Ribbons />
    </AttachAll>
  );
}
