import { useEffect } from "react";
import { storeReferralCode } from "@/affiliate";

/** Captures ?ref=CODE from the URL and stores it for checkout attribution. */
export function AffiliateRefTracker() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) storeReferralCode(ref);
  }, []);

  return null;
}
