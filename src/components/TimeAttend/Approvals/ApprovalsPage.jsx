// File: src/components/TimeAttend/Approvals/ApprovalsPage.jsx
import React, { useState } from "react";
import TimeAttendHeader from "../TimeAttendHeader";
import LeaveApprovals from "./LeaveApprovals";
import CompOffApprovals from "./CompOffApprovals";

const Pill = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={[
      "relative px-3 py-1.5 text-sm rounded-md border",
      active
        ? "bg-white text-black border-black"
        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50",
    ].join(" ")}
  >
    {children}
    {active ? (
      <span className="absolute -top-1 -left-1 h-2 w-2 rounded-full bg-red-500" />
    ) : null}
  </button>
);

export default function ApprovalsPage() {
  const [tab, setTab] = useState("leave"); // "leave" | "compOffs"

  return (
    <div className="space-y-4">
      <TimeAttendHeader />

      {/* Top pills */}
      <div className="flex flex-wrap items-center gap-2">
        <Pill active={tab === "leave"} onClick={() => setTab("leave")}>
          Leave
        </Pill>
        <Pill active={tab === "compOffs"} onClick={() => setTab("compOffs")}>
          Comp Offs
        </Pill>
        <Pill>Leave Encashment</Pill>
        <Pill>Regularizations</Pill>
        <Pill>WFH/OD</Pill>
        <Pill>Remote Clock-in</Pill>
        <Pill>Partial Day</Pill>
        <Pill>Overtime</Pill>
        <Pill>Shift & Weekly off</Pill>
      </div>

      <div className="text-lg font-semibold text-gray-800">
        {tab === "leave" ? "Pending leave approvals" : "Pending comp off approvals"}
      </div>

      {tab === "leave" ? <LeaveApprovals /> : <CompOffApprovals />}
    </div>
  );
}
