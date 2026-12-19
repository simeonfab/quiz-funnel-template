"use client";

import { useEffect } from "react";
import { captureUtm } from "@/lib/session";

// Captures UTM params from the landing URL into sessionStorage so they can be
// persisted to the response row on completion.
export function UtmCapture() {
  useEffect(() => {
    captureUtm(new URLSearchParams(window.location.search));
  }, []);
  return null;
}
