// File: src/components/TimeAttend/Leave/LeaveHeader.jsx
import React from "react";
import { NavLink } from "react-router-dom";

const Pill = ({ to, children }) => (
  <NavLink
    to={to}
    end
    className={({ isActive }) =>
      [
        "px-3 py-2 rounded-md text-sm border transition",
        isActive ? "bg-black text-white border-black"
                 : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50",
      ].join(" ")
    }
  >
    {children}
  </NavLink>
);

export default function LeaveHeader() {
  return (
    <div className="flex items-center gap-2">
      <Pill to="plans">Leave Plans</Pill>
      <Pill to="types">Leave Types</Pill>
      <Pill to="balances">Leave Balances</Pill>
    </div>
  );
}
