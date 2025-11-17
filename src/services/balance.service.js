import { query } from "../Config/db.js";

export async function getEmployeeBalances(empId, year) {
  const [rows] = await query(
    `SELECT leave_type AS type, used, total FROM leave_balances WHERE emp_id = ? AND year = ?`,
    [empId, year]
  );
  return rows;
}

export async function upsertEmployeeBalance(empId, year, type, used, total) {
  await query(
    `INSERT INTO leave_balances (emp_id, year, leave_type, used, total)
     VALUES (?,?,?, ?,?)
     ON DUPLICATE KEY UPDATE used = VALUES(used), total = VALUES(total)`,
    [empId, year, type, used, total]
  );
}

export async function listEmployeesForDropdown() {
  const [rows] = await query(
    `SELECT Emp_id AS id,
            TRIM(REPLACE(CONCAT_WS(' ', First_name, NULLIF(Middle_name,''), Last_name),'  ',' ')) AS name,
            Work_email AS email
       FROM emp
      WHERE Work_email IS NOT NULL
      ORDER BY name`
  );
  return rows;
}
