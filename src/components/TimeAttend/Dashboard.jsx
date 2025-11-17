// File: src/components/TimeAttend/Dashboard.jsx
// ============================================================================
import React from "react";
import TimeAttendHeader from "./TimeAttendHeader";

export default function TADashboard() {
  return (
    <div className="space-y-4">
      <TimeAttendHeader />
      <div className="border rounded p-6 bg-white">Time Attend Dashboard</div>
    </div>
  );
}
