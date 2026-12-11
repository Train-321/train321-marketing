"use client";

// "Christmas 2" — a second, daylight Christmas look for the homepage: an
// American front-porch Christmas (evergreen garland with red bows, a cardinal,
// soft snow, red-white-and-navy offer bar), in the spirit of the Thanksgiving
// theme. Shows ONLY with ?event=christmas2 (aliases below); without it the
// homepage is exactly as it is today. ?event=christmas keeps the night look.

import { useEffect, useState } from "react";

const KEYS = new Set(["christmas2", "xmas2", "christmas-usa", "usa-christmas"]);

/** True after mount when the link asks for ?event=christmas2. */
export function useChristmas2(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("event");
    setOn(KEYS.has(String(raw || "").trim().toLowerCase()));
  }, []);
  return on;
}
