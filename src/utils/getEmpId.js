// src/utils/getEmpId.js
export function resolveEmpIdFromAuthOrStorage(authUser) {
  if (authUser && (authUser.emp_id || authUser.Emp_id || authUser.id)) {
    return authUser.emp_id || authUser.Emp_id || authUser.id;
  }
  const stored = localStorage.getItem("user");
  if (!stored) return null;
  try {
    const raw = JSON.parse(stored);
    const u = Array.isArray(raw) ? raw[0] : raw;
    return u?.emp_id || u?.Emp_id || u?.id || null;
  } catch {
    return null;
  }
}
