// File: src/components/TimeAttend/TimeAttendHeader.jsx
// ---------------------------------------------------------------------------
import React from "react";
import { NavLink } from "react-router-dom";

const Tab = ({ to, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      [
        "px-4 py-2 rounded-md border text-sm transition",
        isActive
          ? "bg-black text-white border-black"
          : "bg-white hover:bg-gray-50 border-gray-200 text-gray-700",
      ].join(" ")
    }
  >
    {children}
  </NavLink>
);

export default function TimeAttendHeader() {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <Tab to="/time-attend/dashboard">Dashboard</Tab>
        <Tab to="/time-attend/approvals">Approvals</Tab>
        <Tab to="/time-attend/leave">Leave</Tab>
        <Tab to="/time-attend/reports">Reports</Tab>
        <Tab to="/time-attend/settings">Settings</Tab>
      </div>
    </div>
  );
}

