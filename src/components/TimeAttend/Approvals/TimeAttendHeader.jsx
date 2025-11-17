// File: src/components/TimeAttend/Leave.jsx
// ---------------------------------------------------------------------------
import React from "react";
import { Outlet } from "react-router-dom";
import TimeAttendHeader from "./TimeAttendHeader";
// IMPORTANT: path matches your screenshot: components/TimeAttend/Approvals/Leave/LeaveHeader.jsx
import LeaveHeader from "./Approvals/Leave/LeaveHeader";

export default function TALeave() {
  return (
    <div className="space-y-4">
      <TimeAttendHeader />

      {/* top card with sub-tabs */}
      <div className="border rounded p-4 bg-white">
        <div className="text-base font-semibold mb-3">Leave</div>
        <LeaveHeader />
      </div>

      {/* main content area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* This is the key: nested pages render here */}
          <Outlet />
        </div>
        <div className="hidden lg:block" />
      </div>
    </div>
  );
}
