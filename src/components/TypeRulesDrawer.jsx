// ============================================================================
// PATH: src/components/TypeRulesDrawer.jsx   <-- MUST live in the SAME folder
// ============================================================================
import { useEffect, useState } from "react";
import { getTypeRules, saveTypeRules } from "../api/leaveRulesApi";

export default function TypeRulesDrawer({ open, planId, typeCode, onClose, onSaved }) {
  const [rules, setRules] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    let ok = true;
    async function load() {
      if (!open || !planId || !typeCode) return;
      try {
        const data = await getTypeRules(planId, typeCode);
        if (ok) setRules(data || {});
      } catch (e) {
        if (ok) setErr(e.message || "Failed to load rules");
      }
    }
    load();
    return () => { ok = false; };
  }, [open, planId, typeCode]);

  async function onSave() {
    setBusy(true); setErr("");
    try {
      await saveTypeRules(planId, typeCode, rules);
      onSaved?.();
      onClose?.();
    } catch (e) {
      setErr(e.message || "Save failed");
    } finally { setBusy(false); }
  }

  if (!open) return null;

  return (
    <div style={{
      position:"fixed", top:0, right:0, width:420, height:"100%", background:"#fff",
      boxShadow:"-4px 0 16px rgba(0,0,0,.15)", padding:16, overflow:"auto", zIndex:1000
    }}>
      <h3 style={{marginTop:0}}>Edit Rules — {typeCode}</h3>

      <fieldset style={{marginBottom:12}}>
        <legend>Accrual</legend>
        <label>Yearly quota:&nbsp;
          <input
            type="number" step="0.01"
            value={rules?.accrual?.yearly_quota ?? ""}
            onChange={(e)=>setRules(r=>({
              ...r, accrual:{ ...(r.accrual||{}), yearly_quota: e.target.value===""?null:Number(e.target.value) }
            }))}
          />
        </label>
        <label style={{marginLeft:12}}>
          <input
            type="checkbox"
            checked={!!rules?.accrual?.is_unlimited}
            onChange={(e)=>setRules(r=>({
              ...r, accrual:{ ...(r.accrual||{}), is_unlimited: e.target.checked?1:0 }
            }))}
          />
          &nbsp;Unlimited
        </label>
      </fieldset>

      <fieldset style={{marginBottom:12}}>
        <legend>Application</legend>
        <label>Max consecutive days:&nbsp;
          <input
            type="number" step="0.01"
            value={rules?.application?.max_consecutive_days ?? ""}
            onChange={(e)=>setRules(r=>({
              ...r, application:{ ...(r.application||{}), max_consecutive_days: e.target.value===""?null:Number(e.target.value) }
            }))}
          />
        </label>
      </fieldset>

      {err && <div style={{color:"red", marginBottom:8}}>{err}</div>}

      <div style={{display:"flex", gap:8}}>
        <button disabled={busy} onClick={onSave}>Save</button>
        <button disabled={busy} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

