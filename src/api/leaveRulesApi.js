// ============================================================================
// PATH: src/api/leaveRulesApi.js
// ============================================================================
const BASE = import.meta?.env?.VITE_API_BASE || "";

async function http(method, url, body) {
  const res = await fetch(`${BASE}${url}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${method} ${url} failed (${res.status}): ${text}`);
  }
  return res.status === 204 ? null : res.json();
}

export function getTypeRules(planId, typeCode) {
  return http("GET", `/api/leave/plans/${planId}/types/${encodeURIComponent(typeCode)}/rules`);
}
export function saveTypeRules(planId, typeCode, rules) {
  return http("PUT", `/api/leave/plans/${planId}/types/${encodeURIComponent(typeCode)}/rules`, rules);
}
export default { getTypeRules, saveTypeRules };