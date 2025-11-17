// File: src/components/TimeAttend/Ping.jsx
// ---------------------------------------------------------------------------
import React from "react";
import TimeAttendHeader from "./TimeAttendHeader";

export default function Ping() {
  console.log("[Ping] render");
  return (
    <div className="space-y-4">
      <TimeAttendHeader />
      <div className="border rounded p-6 bg-white">
        <div className="text-xl font-semibold">Time Attend is Rendering ✅</div>
        <div className="text-sm text-gray-600">
          If you see this, routing + layout are OK.
        </div>
      </div>
    </div>
  );
}
