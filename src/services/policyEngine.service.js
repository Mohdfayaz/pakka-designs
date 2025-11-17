import { query } from "../Config/db.js";

/** Fetch assigned plan + the specific type row (with settings) for an employee */
export async function getEmployeePlanAndType(empId, leaveTypeName) {
  const [assRows] = await query(
    `SELECT p.id AS planId, p.name AS planName, p.period_start, p.period_end
       FROM leave_plan_assignments a
       JOIN leave_plans p ON p.id = a.plan_id
      WHERE a.emp_id = ?`,
    [empId]
  );
  if (!assRows.length) return { plan: null, typeRow: null };

  const plan = assRows[0];
  const [typeRows] = await query(
    `SELECT *
       FROM leave_plan_types
      WHERE plan_id = ? AND leave_type_name = ?`,
    [plan.planId, leaveTypeName]
  );
  return { plan, typeRow: typeRows[0] || null };
}

/** Pulls balances for (optionally) other types to support cross-restrictions */
export async function getBalancesMap(empId, year) {
  const [rows] = await query(
    `SELECT leave_type, used, total
       FROM leave_balances
      WHERE emp_id = ? AND year = ?`,
    [empId, year]
  );
  const map = {};
  rows.forEach(r => { map[r.leave_type] = { used: Number(r.used), total: Number(r.total) }; });
  return map;
}

/** Get approved days taken in a range for a type (for usage limits) */
export async function getTakenDays(empId, leaveTypeName, year) {
  const [rows] = await query(
    `SELECT COALESCE(SUM(DATEDIFF(toDate, fromDate) + 1),0) AS taken
       FROM leave_requests
      WHERE requestedById = ?
        AND leaveType = ?
        AND status='Approved'
        AND YEAR(fromDate) = ?`,
    [empId, leaveTypeName, year]
  );
  return Number(rows[0]?.taken || 0);
}

/** Main evaluation based on settings JSON from your drawer structure */
export async function evaluateLeaveAgainstPolicy({
  empId,
  leaveTypeName,
  fromDate,
  toDate,
  note
}) {
  const from = new Date(fromDate);
  const to = new Date(toDate);
  if (isNaN(from) || isNaN(to) || to < from) {
    return { ok: false, reason: "Invalid date range." };
  }

  const { plan, typeRow } = await getEmployeePlanAndType(empId, leaveTypeName);
  if (!plan || !typeRow) {
    return { ok: false, reason: "No leave plan or matching leave type configured for employee." };
  }

  const settings = typeRow.settings ? JSON.parse(typeRow.settings) : null;
  if (!settings) {
    // no settings → allow by default
    return { ok: true, reason: "No rules found; allowed." };
  }

  const year = from.getFullYear();
  const msPerDay = 1000*60*60*24;
  const reqDays = Math.round((to - from) / msPerDay) + 1;

  // RULE: Leave Application rules
  const app = settings.leaveApplication || {};
  const rules = app.rules || {};
  const resr = app.restrictions || {};
  const use  = app.usageLimits || {};

  // 1) Limit backdated
  if (rules.limitBackdatedEnabled) {
    const now = new Date();
    const daysOld = Math.floor((now.setHours(0,0,0,0) - new Date(fromDate).setHours(0,0,0,0)) / msPerDay);
    if (daysOld > 0 && daysOld > Number(rules.withinDays || 0)) {
      return { ok: false, reason: `Backdated requests limited to ${rules.withinDays} day(s).` };
    }
    if (rules.beforeNthEnabled && new Date().getDate() > Number(rules.beforeNthDay || 1) && daysOld > 0) {
      return { ok: false, reason: `Past-dated leave must be applied before day ${rules.beforeNthDay}.` };
    }
  }

  // 2) Not allowed earlier than N days before start
  if (resr.notAllowedEarlierEnabled) {
    const now = new Date();
    const diff = Math.floor((new Date(fromDate).setHours(0,0,0,0) - now.setHours(0,0,0,0)) / msPerDay);
    if (diff > 0 && diff < Number(resr.notAllowedEarlierDays || 0)) {
      return { ok: false, reason: `Must apply at least ${resr.notAllowedEarlierDays} day(s) before start.` };
    }
  }

  // 3) Cannot use same-year accrued (simple: block if same calendar year)
  if (resr.cannotUseSameYearAccrued) {
    const nowYr = new Date().getFullYear();
    if (year === nowYr) {
      return { ok: false, reason: "Cannot use leave in the same year it is accrued." };
    }
  }

  // 4) This leave unavailable when there is balance in other types
  if (resr.unavailableWhenBalanceEnabled && Array.isArray(resr.unavailableTypes) && resr.unavailableTypes.length) {
    const balances = await getBalancesMap(empId, year);
    const hasOtherBalance = resr.unavailableTypes.some(t => {
      const b = balances[t];
      if (!b) return false;
      return (Number(b.total) - Number(b.used)) > 0;
    });
    if (hasOtherBalance) {
      return { ok: false, reason: `Unavailable while balance exists in: ${resr.unavailableTypes.join(", ")}` };
    }
  }

  // 5) Cannot be availed with (check overlap in Approved range for any of those)
  if (resr.cannotAvailWithEnabled && Array.isArray(resr.cannotAvailWithTypes) && resr.cannotAvailWithTypes.length) {
    const [rows] = await query(
      `SELECT 1 FROM leave_requests
        WHERE requestedById = ?
          AND leaveType IN ( ${resr.cannotAvailWithTypes.map(()=>'?').join(',')} )
          AND status='Approved'
          AND NOT( toDate < ? OR fromDate > ? )
        LIMIT 1`,
      [empId, ...resr.cannotAvailWithTypes, fromDate, toDate]
    );
    if (rows.length) {
      return { ok: false, reason: `Cannot be availed with: ${resr.cannotAvailWithTypes.join(", ")}` };
    }
  }

  // 6) Usage limits: max consecutive days
  if (use.maxConsecutiveEnabled && reqDays > Number(use.maxConsecutiveDays || 0)) {
    return { ok: false, reason: `Max consecutive days allowed is ${use.maxConsecutiveDays}.` };
  }

  // 7) Min request when balance more than X
  if (resr.minRequestWhenBalanceMoreEnabled) {
    // compute current balance from leave_balances
    const balances = await getBalancesMap(empId, year);
    const b = balances[leaveTypeName];
    const available = b ? Math.max(0, Number(b.total) - Number(b.used)) : 0;
    if (available > Number(resr.balanceMoreThanDays || 0) && reqDays < Number(resr.minRequestDays || 0)) {
      return { ok: false, reason: `Minimum ${resr.minRequestDays} day(s) must be requested when balance > ${resr.balanceMoreThanDays}.` };
    }
  }

  // 8) Attachments rule (FYI - front-end can enforce, backend just hints)
  const needsAttachment = (app?.restrictions?.attachmentsEnabled && reqDays > Number(app.restrictions.attachmentsIfMoreThanDays || 0));

  // If all checks pass
  return { ok: true, reason: "Allowed by plan rules.", hints: { needsAttachment } };
}
