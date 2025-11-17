

import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5550/api";

export default function TimesheetSettings({
  projectId,
  projectName,
  projectManagers = [],
  employees = [],
  onSaved,
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    require_approval: 0,
    pm_toggle: 0,        // ✅ NEW: PM toggle
    dh_toggle: 0,        // ✅ NEW: Department Head toggle
  });

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const r = await axios.get(
          `${API_URL}/projects/${projectId}/settings/timesheet-approval`
        );
        if (!alive) return;
        const s = r.data || {};
        setForm({
          require_approval: s.require_approval ? 1 : 0,
          pm_toggle: s.l1_approver === "PROJECT_MANAGER" ? 1 : 0,
          dh_toggle: s.l2_approver === "DEPARTMENT_HEAD" ? 1 : 0,
        });
      } catch (e) {
        console.error("Timesheet settings load failed:", e);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [projectId]);

  const onChange = (e) => {
    const { name, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? (checked ? 1 : 0) : e.target.value }));
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        require_approval: form.require_approval ? 1 : 0,
        l1_approver: form.pm_toggle ? "PROJECT_MANAGER" : null,
        l2_approver: form.dh_toggle ? "DEPARTMENT_HEAD" : null,
      };
      await axios.put(
        `${API_URL}/projects/${projectId}/settings/timesheet-approval`,
        payload
      );
      onSaved && onSaved();
      alert("✅ Settings saved successfully!");
    } catch (e) {
      console.error("Timesheet settings save failed:", e);
      alert("❌ Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-gray-500">Loading settings…</div>;

  const isDisabled = !form.require_approval;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-white">
        <div className="p-4 border-b">
          <h4 className="text-lg font-semibold">Timesheet Approvals</h4>
          <p className="text-xs text-gray-500 mt-1">{projectName || ""}</p>
        </div>

        <div className="p-4 space-y-4">
          {/* Main Checkbox */}
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="require_approval"
              checked={!!form.require_approval}
              onChange={onChange}
              className="h-5 w-5"
            />
            <span className="text-sm font-medium">Does the project timesheet require approval?</span>
          </label>

          {/* LEVEL 1: Project Manager Toggle */}
          <div
            className={`rounded-lg border ${
              isDisabled ? "opacity-50 pointer-events-none bg-gray-50" : "bg-white"
            }`}
          >
            <div className="px-4 py-3 bg-gray-50 border-b flex items-center justify-between">
              <div className="font-semibold">LEVEL 1</div>
              <div className="text-xs text-gray-500">Approver: Project Manager</div>
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-sm font-medium">Project Manager</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="pm_toggle"
                  checked={!!form.pm_toggle}
                  onChange={onChange}
                  disabled={isDisabled}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                <span className="ms-3 text-sm font-medium text-gray-900">
                  {form.pm_toggle ? "ON" : "OFF"}
                </span>
              </label>
            </div>
          </div>

          {/* LEVEL 2: Department Head Toggle */}
          <div
            className={`rounded-lg border ${
              isDisabled ? "opacity-50 pointer-events-none bg-gray-50" : "bg-white"
            }`}
          >
            <div className="px-4 py-3 bg-gray-50 border-b flex items-center justify-between">
              <div className="font-semibold">LEVEL 2</div>
              <div className="text-xs text-gray-500">Approver: Department Head</div>
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-sm font-medium">Department Head</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="dh_toggle"
                  checked={!!form.dh_toggle}
                  onChange={onChange}
                  disabled={isDisabled}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                <span className="ms-3 text-sm font-medium text-gray-900">
                  {form.dh_toggle ? "ON" : "OFF"}
                </span>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={save}
              disabled={saving}
              className="px-6 py-2 bg-indigo-600 text-white rounded-md font-semibold hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Settings"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}