// src/components/MyTasks/MyTasks.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  async function fetchTasks() {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5550/api/my-tasks", {
        withCredentials: true,
      });
      // ✅ Handle both array or object responses from backend
      const data = Array.isArray(res.data) ? res.data : res.data?.tasks || [];

      console.log("✅ Fetched tasks from API:", data);

      // Debug: Log each task's hours_display
      data.forEach((task, idx) => {
        console.log(`Task ${idx + 1}: "${task.task_name}"`);
        console.log(`  - hours_display: "${task.hours_display}"`);
        console.log(`  - completed_hours: ${task.completed_hours}`);
        console.log(`  - total_hours: ${task.total_hours}`);
      });

      setTasks(data);
    } catch (err) {
      console.error("❌ Fetch tasks failed:", err);
      setError("Unable to fetch tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
    if (autoRefresh) {
      const t = setInterval(fetchTasks, 60 * 1000);
      return () => clearInterval(t);
    }
  }, [autoRefresh]);

  // Helper function to format DD-MM-YYYY
  const formatDate = (d) => {
    if (!d) return "NA";
    const date = new Date(d);
    if (isNaN(date.getTime())) return "NA";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  if (loading) {
    return (
      <div style={{ padding: 20, textAlign: "center" }}>
        <div style={{ fontSize: 18 }}>Loading tasks...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 20 }}>
        <div style={{ color: "red", fontSize: 16 }}>{error}</div>
        <button
          onClick={fetchTasks}
          style={{ marginTop: 10, padding: "8px 16px", cursor: "pointer" }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!tasks.length) {
    return (
      <div style={{ padding: 20 }}>
        <h2 style={{ marginBottom: 16 }}>My Tasks</h2>
        <div style={{ color: "#666" }}>No tasks assigned</div>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ marginBottom: 16 }}>My Tasks</h2>
      <div style={{ marginBottom: 16 }}>
        <label
          style={{ display: "flex", alignItems: "center", cursor: "pointer" }}
        >
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
            style={{ marginRight: 8, cursor: "pointer" }}
          />
          <span>Auto-refresh every 1 minute</span>
        </label>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            border: "1px solid #ddd",
          }}
        >
          <thead style={{ background: "#f5f5f5" }}>
            <tr>
              <th style={th}>Task</th>
              <th style={th}>Project</th>
              <th style={th}>Project Manager</th>
              <th style={th}>Start Date</th>
              <th style={th}>End Date</th>
              <th style={th}>Hours (Completed / Total)</th>
              <th style={th}>Task Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => {
              console.log(`Rendering task: ${t.task_name}`, {
                hours_display: t.hours_display,
                completed_hours: t.completed_hours,
                total_hours: t.total_hours,
              });

              // Get hours from the API response
              const hoursDisplay = t.hours_display || "0.00 hrs / 0.00 hrs";

              // Parse the hours - FIXED: Use API values directly
              let completedHours = 0;
              let totalHours = 0;

              try {
                // Method 1: Use the pre-calculated values from API (PREFERRED)
                if (
                  t.completed_hours !== undefined &&
                  t.total_hours !== undefined
                ) {
                  completedHours = parseFloat(t.completed_hours) || 0;
                  totalHours = parseFloat(t.total_hours) || 0;
                  console.log(
                    `  Using API values: ${completedHours} / ${totalHours}`
                  );
                }
                // Method 2: Parse from hours_display string as fallback
                else {
                  // FIXED: Split by " hrs / " instead of "hrs /"
                  const parts = hoursDisplay.split(" hrs / ");
                  if (parts.length === 2) {
                    completedHours = parseFloat(parts[0].trim()) || 0;
                    totalHours =
                      parseFloat(parts[1].replace(" hrs", "").trim()) || 0;
                    console.log(
                      `  Parsed from string: ${completedHours} / ${totalHours}`
                    );
                  }
                }
              } catch (parseError) {
                console.error("Error parsing hours:", parseError);
              }

              // Calculate percentage for progress bar
              const percent =
                totalHours > 0
                  ? Math.min(100, (completedHours / totalHours) * 100)
                  : 0;

              // Color coding based on progress
              const barColor =
                percent >= 80
                  ? "#4caf50" // Green - 80%+
                  : percent >= 40
                  ? "#ff9800" // Orange - 40-79%
                  : "#f44336"; // Red - Below 40%

              return (
                <tr
                  key={t.task_id}
                  style={{
                    borderBottom: "1px solid #eee",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#f9f9f9")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <td style={td}>{t.task_name || "NA"}</td>
                  <td style={td}>{t.project_name || "NA"}</td>
                  <td style={td}>{t.project_manager_name || "NA"}</td>
                  <td style={td}>{formatDate(t.project_startDate)}</td>
                  <td style={td}>{formatDate(t.project_endDate)}</td>
                  <td style={td}>
                    <div style={{ minWidth: 150 }}>
                      {/* Hours text */}
                      <div
                        style={{
                          fontSize: 13,
                          marginBottom: 6,
                          fontWeight: 500,
                          color: "#333",
                        }}
                      >
                        {hoursDisplay}
                      </div>

                      {/* Progress bar */}
                      <div
                        style={{
                          height: 10,
                          width: "100%",
                          background: "#e0e0e0",
                          borderRadius: 5,
                          overflow: "hidden",
                          position: "relative",
                        }}
                      >
                        <div
                          style={{
                            width: `${percent}%`,
                            height: "100%",
                            background: barColor,
                            borderRadius: 5,
                            transition:
                              "width 0.5s ease, background-color 0.3s ease",
                          }}
                        />
                      </div>

                      {/* Percentage text */}
                      <div
                        style={{
                          fontSize: 11,
                          marginTop: 4,
                          color: "#666",
                          textAlign: "center",
                        }}
                      >
                        {percent.toFixed(1)}%
                      </div>
                    </div>
                  </td>
                  <td style={td}>
                    <span
                      style={{
                        padding: "4px 8px",
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 500,
                        backgroundColor:
                          t.task_status === "Completed"
                            ? "#e8f5e9"
                            : t.task_status === "In Progress"
                            ? "#fff3e0"
                            : t.task_status === "Pending"
                            ? "#ffebee"
                            : "#f5f5f5",
                        color:
                          t.task_status === "Completed"
                            ? "#2e7d32"
                            : t.task_status === "In Progress"
                            ? "#ef6c00"
                            : t.task_status === "Pending"
                            ? "#c62828"
                            : "#666",
                      }}
                    >
                      {t.task_status || "NA"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Debug info - Remove this in production */}
      <div
        style={{
          marginTop: 20,
          padding: 10,
          background: "#f5f5f5",
          borderRadius: 4,
          fontSize: 12,
          color: "#666",
        }}
      >
        <strong>Debug Info:</strong> {tasks.length} tasks loaded. Check browser
        console for detailed logs.
      </div>
    </div>
  );
}

const th = {
  textAlign: "left",
  padding: 12,
  fontWeight: "bold",
  borderBottom: "2px solid #ddd",
  backgroundColor: "#fafafa",
  color: "#333",
};

const td = {
  padding: 12,
  verticalAlign: "middle",
  borderBottom: "1px solid #eee",
};
