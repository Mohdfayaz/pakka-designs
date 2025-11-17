import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext"; // ✅ correct depth: src/context/AuthContext

const API_URL = "http://localhost:5550/api/leave";

export default function CompOffCreditModal({ onClose, onSuccess }) {
  const { user } = useAuth();

  // Resolve the current employee id safely (context → localStorage)
  const selfId = useMemo(() => {
    const ctxId = user?.emp_id || user?.Emp_id || user?.id;
    if (ctxId) return String(ctxId);
    try {
      const stored = JSON.parse(localStorage.getItem("user") || "null");
      const id = stored?.emp_id || stored?.Emp_id || stored?.id;
      return id ? String(id) : "";
    } catch {
      return "";
    }
  }, [user]);

  const [managers, setManagers] = useState([]);
  const [note, setNote] = useState("");
  const [halfDay, setHalfDay] = useState(false);
  const [notifyManagerId, setNotifyManagerId] = useState("");
  const [dates, setDates] = useState([]);
  const [dateInput, setDateInput] = useState("");

  // Load managers list and EXCLUDE the logged-in employee
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API_URL}/employees`);
        const normalized = (res.data || []).map((m) => {
          const id = String(m.id || m.ID || m.Emp_id || m.emp_id || "");
          const name =
            m.name ||
            m.Display_name ||
            m.display_name ||
            [m.First_name, m.Last_name].filter(Boolean).join(" ") ||
            "(No Name)";
        return { id, name };
        });
        setManagers(normalized.filter((p) => p.id && p.id !== selfId));
      } catch {
        setManagers([]);
      }
    })();
  }, [selfId]);

  const addDate = () => {
    if (!dateInput) return;
    // Expecting YYYY-MM-DD from <input type="date">
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
      alert("Please pick a valid date.");
      return;
    }
    if (dates.includes(dateInput)) return;
    setDates((prev) => [...prev, dateInput].sort());
    setDateInput("");
  };

  const removeDate = (d) => setDates((prev) => prev.filter((x) => x !== d));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selfId) {
      alert("Not authenticated. Please log in again.");
      return;
    }
    if (!notifyManagerId) {
      alert("Select your notify manager.");
      return;
    }
    if (String(notifyManagerId) === String(selfId)) {
      alert("You cannot select yourself as the notify manager.");
      return;
    }
    if (dates.length === 0) {
      alert("Add at least one date you worked.");
      return;
    }

    try {
      await axios.post(`${API_URL}/comp-off/credit`, {
        requestedById: selfId,
        notifyManagerId: String(notifyManagerId),
        dates,
        halfDay,
        note,
      });
      alert("Comp Off credit request submitted to your manager.");
      onSuccess?.();
    } catch (err) {
      console.error("Comp Off submit failed:", err);
      alert(
        err?.response?.data?.message ||
          "Failed to submit Comp Off request"
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-xl p-6 rounded-lg shadow-xl relative">
        <div className="flex justify-between items-center pb-4 border-b">
          <h2 className="text-xl font-bold">Request Credit for Compensatory Off</h2>
          <button onClick={onClose} className="text-3xl text-gray-500 hover:text-gray-800">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-600">Compensatory off dates</label>
            <div className="flex gap-2 mt-1">
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="p-2 border rounded-md"
              />
              <button type="button" onClick={addDate} className="px-3 py-2 bg-gray-100 rounded-md">
                Add
              </button>
            </div>
            {dates.length === 0 ? (
              <p className="text-xs text-red-600 mt-1">Compoff request dates are required</p>
            ) : (
              <ul className="mt-2 flex flex-wrap gap-2">
                {dates.map((d) => (
                  <li key={d} className="px-2 py-1 bg-gray-100 rounded-md flex items-center gap-2">
                    <span>{d}</span>
                    <button type="button" onClick={() => removeDate(d)} className="text-red-500">
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={halfDay}
              onChange={(e) => setHalfDay(e.target.checked)}
            />
            Request Half Day
          </label>

          <div>
            <label className="text-sm font-medium text-gray-600">Notify Manager</label>
            <select
              value={notifyManagerId}
              onChange={(e) => setNotifyManagerId(e.target.value)}
              required
              className="w-full p-2 border rounded-md mt-1"
            >
              <option value="">Select a manager...</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Note</label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-2 border rounded-md mt-1"
              placeholder="Optional"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 rounded-lg">
              Cancel
            </button>
            <button type="submit" className="py-2 px-4 bg-green-600 text-white rounded-lg">
              Confirm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
