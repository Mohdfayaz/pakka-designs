// frontend/src/components/Leave/CompOffBalanceCard.jsx
import { useEffect, useMemo, useState, useCallback } from "react";
import PropTypes from "prop-types";

export default function CompOffBalanceCard({ empId, apiBase = "/api", title = "Comp Off" }) {
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState({ credited: 0, used: 0, balance: 0 });

  const fetchBalance = useCallback(async () => {
    try {
      setLoading(true);
      const r = await fetch(`${apiBase}/leave/comp-off/balance/${encodeURIComponent(empId)}`, {
        credentials: "include",
      });
      const data = await r.json();
      if (r.ok) setBalance({ credited: data.credited || 0, used: data.used || 0, balance: data.balance || 0 });
    } finally {
      setLoading(false);
    }
  }, [apiBase, empId]);

  useEffect(() => { fetchBalance(); }, [fetchBalance]);

  // Live updates via SSE
  useEffect(() => {
    const es = new EventSource(`${apiBase}/leave/comp-off/events`);
    const onAny = (e) => {
      try {
        const { payload } = JSON.parse(e.data || "{}");
        if (!payload || !payload.emp_id || String(payload.emp_id) !== String(empId)) return;
      } catch { /* ignore */ }
      fetchBalance();
    };
    es.addEventListener("comp_off_balance_updated", onAny);
    es.addEventListener("comp_off_status", onAny);
    es.addEventListener("comp_off_stats_invalidate", onAny);
    return () => es.close();
  }, [apiBase, empId, fetchBalance]);

  const pretty = useMemo(() => ({
    credited: Number(balance.credited || 0).toFixed(2).replace(/\.00$/, ""),
    used: Number(balance.used || 0).toFixed(2).replace(/\.00$/, ""),
    remain: Number(balance.balance || 0).toFixed(2).replace(/\.00$/, ""),
  }), [balance]);

  return (
    <div className="rounded-2xl shadow p-5 border border-gray-100">
      <div className="text-lg font-semibold mb-2">{title}</div>

      <div className="flex items-center justify-center my-3">
        <div className="text-4xl font-bold">{loading ? "…" : pretty.remain}</div>
        <div className="ml-2 text-gray-500">Balance</div>
      </div>

      {/* No Annual Quota shown for Comp Off */}
      <div className="mt-2 text-sm text-gray-700">
        <div>Credited: <span className="font-medium">{pretty.credited} day(s)</span></div>
        <div>Taken: <span className="font-medium">{pretty.used} day(s)</span></div>
        <div>Balance: <span className="font-medium">{pretty.remain} day(s)</span></div>
      </div>
    </div>
  );
}

CompOffBalanceCard.propTypes = {
  empId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  apiBase: PropTypes.string,
  title: PropTypes.string,
};
