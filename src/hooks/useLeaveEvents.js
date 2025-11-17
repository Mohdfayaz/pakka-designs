// NEW FILE
// File: src/hooks/useLeaveEvents.js
// ================================================
import { useEffect, useRef } from "react";

export default function useLeaveEvents({ onCompOffStatus, onCompOffBalanceUpdated, onHRStatsInvalidate } = {}) {
  const esRef = useRef(null);

  useEffect(() => {
    try {
      const es = new EventSource("http://localhost:5550/api/leave/comp-off/events", { withCredentials: true });
      esRef.current = es;

      es.addEventListener("comp_off_status", () => onCompOffStatus && onCompOffStatus());
      es.addEventListener("comp_off_balance_updated", () => onCompOffBalanceUpdated && onCompOffBalanceUpdated());
      es.addEventListener("comp_off_stats_invalidate", () => onHRStatsInvalidate && onHRStatsInvalidate());
      es.onerror = () => { /* browser retries */ };
    } catch { /* no-op */ }

    return () => {
      if (esRef.current) { esRef.current.close(); esRef.current = null; }
    };
  }, [onCompOffStatus, onCompOffBalanceUpdated, onHRStatsInvalidate]);
}
