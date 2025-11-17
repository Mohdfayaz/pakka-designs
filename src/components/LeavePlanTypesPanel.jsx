// ============================================================================
// FILE: src/components/LeavePlanTypesPanel.jsx
// PURPOSE: Lists plans/types and opens the rules drawer
// ============================================================================
import { useEffect, useState } from "react";
import TypeRulesDrawer from "./TypeRulesDrawer";

function normalizeTypeCode(s) {
  return String(s || "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/gi, "")
    .toLowerCase()
    .slice(0, 80) || "type";
}

export default function LeavePlanTypesPanel() {
  const [plans, setPlans] = useState([]);
  const [drawer, setDrawer] = useState({ open: false, planId: null, typeCode: "" });
  const [error, setError] = useState("");

  async function fetchPlans() {
    try {
      setError("");
      const res = await fetch("/api/leave/plans");
      if (!res.ok) throw new Error(`Failed to load plans (${res.status})`);
      const data = await res.json();
      setPlans(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Failed to load plans");
    }
  }
  useEffect(() => { fetchPlans(); }, []);

  function openRules(planId, displayType) {
    setDrawer({ open: true, planId, typeCode: normalizeTypeCode(displayType) });
  }

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Leave Plan Types — Rules</h2>
      {error && <div style={{ color: "red", marginBottom: 8 }}>{error}</div>}
      {plans.map((p) => (
        <div key={p.id} style={{ border: "1px solid #e5e7eb", padding: 12, marginBottom: 12, borderRadius: 8 }}>
          <h4 style={{ marginTop: 0, marginBottom: 8 }}>{p.name}</h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
            {[...(p.config || []), ...(p.statutory || [])].map((t) => (
              <div key={`${p.id}-${t.type}`} style={{ display: "contents" }}>
                <div>{t.type}</div>
                <button onClick={() => openRules(p.id, t.type)}>Edit Rules</button>
              </div>
            ))}
          </div>
        </div>
      ))}

      <TypeRulesDrawer
        open={drawer.open}
        planId={drawer.planId}
        typeCode={drawer.typeCode}
        onSaved={fetchPlans}
        onClose={() => setDrawer({ open: false, planId: null, typeCode: "" })}
      />
    </div>
  );
}