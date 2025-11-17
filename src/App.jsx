// File: src/App.jsx
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Shared Layout
import Sidebar from "./components/Siderbar.jsx";
import Header from "./components/Header";

// Core Pages
import HomePage from "./Pages/Home";
import RoleBasedDashboard from "./Pages/RoleBasedDashboard";
import ViewProfile from "./Pages/ViewProfile";

// HR Forms
import EmpBasicDetails from "./Pages/Basic_Details";
import JobDetailsForm from "./Pages/Job_Details";
import WorkDetailsForm from "./Pages/Work_Details";
import BankDetailsForm from "./Pages/Bank_Details";

// Pakka & Timesheet
import PakkaFrontend from "./Pages/PAKKA_Pages/PakkaFrontend";
import TimesheetPage from "./components/Timesheet/TimesheetPage";
import LeavePage from "./Pages/PAKKA_Pages/LeavePage.jsx";

// My Tasks
import MyTasks from "./components/my_tasks/Mytasks.jsx";

// Laptop Management
import Device from "./Pages/PAKKA_Pages/Devices.jsx";

// Assets tabs
import Assits from "./Pages/PAKKA_Pages/Assits.jsx";

// Auth
import Login from "./Login_Pages/Login";
import Register from "./Login_Pages/Register";
import ForgotPassword from "./Login_Pages/ForgotPassword";
import ResetPassword from "./Login_Pages/ResetPassword";

// Utilities / Others
import HolidayCalendar from "./components/calender/HolidayCalender";
import InboxPage from "./Pages/InboxPage.jsx";
import FeedPage from "./Pages/FeedPage.jsx";

// Attendance (existing)
import MyAttendance from "./components/Attendance/AttendanceSheet";
import TeamView from "./components/Attendance/EmployeeSelection";
import EmployeeAttendance from "./components/Attendance/AttendanceSheet";

// Toasts
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Misc
import EmployeeHovercard from "./components/EmployeeHovercard/EmployeeHovercard.jsx";
import WishesNotification from "./components/EmployeeHovercard/WishesNotification.jsx";

import TimesheetApprovals from "./components/Timesheet/MyTeam/TimesheetApproval.jsx";
import ProjectTime from "./components/Timesheet/MyTeam/ProjectTime.jsx";
import EmployeeTime from "./components/Timesheet/MyTeam/EmployeeTime.jsx";
import TimesheetPolicies from "./components/Timesheet/Timesheet_Policies/TimesheetPolicies.jsx";
import PolicyAllocation from "./components/Timesheet/Timesheet_Policies/PolicyAllocation.jsx";

import HRAllocation from "./Pages/HRAllocation/HRAllocation.jsx";
import TypeManagement from "./Pages/TypeManagement/TypeManagement.jsx";
import ProbationNoticePeriod from "./Pages/ProbationNoticePeriod/ProbationNoticePeriod.jsx";

// Approvals (Timesheet)
import Approvals from "./components/Approvals/Approvals.jsx";

// Time Attend pages
import TADashboard from "./components/TimeAttend/Dashboard.jsx";
import ApprovalsPage from "./components/TimeAttend/Approvals/ApprovalsPage.jsx";
import TALeave from "./components/TimeAttend/Leave.jsx";
import TAReports from "./components/TimeAttend/Reports.jsx";
import TASettings from "./components/TimeAttend/Settings.jsx";

// Leave admin subpages
import LeavePlans from "./components/TimeAttend/Approvals/Leave/LeavePlans.jsx";
import LeaveTypes from "./components/TimeAttend/Approvals/Leave/LeaveTypes.jsx";
import LeaveBalancesAdmin from "./components/TimeAttend/Approvals/Leave/LeaveBalances.jsx";

// 🔥 NEW: Rules Editor panel that opens the rules drawer (from earlier snippet)
import LeavePlanTypesPanel from "./components/LeavePlanTypesPanel.jsx";

import ShiftManagement from "./components/TimeAttend/ShiftManagement.jsx";

const withLeaveLayout = (node) => (
  <div className="-m-6">
    <div className="min-h-screen w-full flex bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6 overflow-auto">{node}</main>
      </div>
    </div>
  </div>
);

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="p-6">
          <ToastContainer
            position="top-right"
            newestOnTop={false}
            rtl={false}
            pauseOnFocusLoss
            theme="light"
          />

          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/forgotpassword" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/register" element={<Register />} />
            <Route path="/leave" element={<LeavePage />} />
            {/* Root */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            {/* Protected */}
            <Route
              path="/feed"
              element={
                <ProtectedRoute>
                  <FeedPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <RoleBasedDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pakka-frontend"
              element={
                <ProtectedRoute>
                  <PakkaFrontend />
                </ProtectedRoute>
              }
            />
            <Route
              path="/timesheet"
              element={
                <ProtectedRoute>
                  <TimesheetPage />
                </ProtectedRoute>
              }
            />
            {/* Timesheet Approvals */}
            <Route
              path="/approvals"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<Approvals />)}
                </ProtectedRoute>
              }
            />
            {/* My Tasks Page */}
            <Route
              path="/mytasks"
              element={
                <ProtectedRoute>{withLeaveLayout(<MyTasks />)}</ProtectedRoute>
              }
            />
            {/* HR/Admin */}
            <Route
              path="/add-employee"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  {withLeaveLayout(<EmpBasicDetails />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/basic-details"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  <EmpBasicDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/job-details"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  <JobDetailsForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/work-details"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  <WorkDetailsForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bank-details"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  <BankDetailsForm />
                </ProtectedRoute>
              }
            />
            {/* Profiles */}
            <Route
              path="/profile/me"
              element={
                <ProtectedRoute>
                  <ViewProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ViewProfile />
                </ProtectedRoute>
              }
            />
            {/* Inbox */}
            <Route path="/inbox" element={<InboxPage />} />
            <Route
              path="/holidays"
              element={
                <ProtectedRoute>
                  <HolidayCalendar />
                </ProtectedRoute>
              }
            />
            {/* Attendance */}
            <Route
              path="/attendance"
              element={
                <ProtectedRoute>
                  <Navigate to="/attendance/my" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/attendance/my"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<MyAttendance />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/attendance/team"
              element={
                <ProtectedRoute>{withLeaveLayout(<TeamView />)}</ProtectedRoute>
              }
            />
            <Route
              path="/attendance/view/:empId"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<EmployeeAttendance />)}
                </ProtectedRoute>
              }
            />
            {/* Laptop Management */}
            <Route
              path="/device"
              element={
                <ProtectedRoute>{withLeaveLayout(<Device />)}</ProtectedRoute>
              }
            />
            {/* Assets */}
            <Route
              path="/assits"
              element={
                <ProtectedRoute>{withLeaveLayout(<Assits />)}</ProtectedRoute>
              }
            />
            {/* Misc */}
            <Route
              path="/wishes-notification"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<WishesNotification />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/employee-hovercard"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(
                    <EmployeeHovercard
                      empId={null}
                      wishType="birthday"
                      onClose={() => {}}
                      position={{ x: 0, y: 0 }}
                    />
                  )}
                </ProtectedRoute>
              }
            />
            {/* ✅ NEW: My Team Routes (Admin/HR only) */}
            <Route
              path="/my-team/timesheet-approvals"
              element={<TimesheetApprovals />}
            />
            <Route path="/my-team/project-time" element={<ProjectTime />} />
            {/* ✅ NEW: My Team Routes */}
            <Route
              path="/my-team/timesheet-approvals"
              element={<TimesheetApprovals />}
            />
            <Route path="/my-team/project-time" element={<ProjectTime />} />
            <Route
              path="/my-team/employee-time"
              element={<EmployeeTime />}
            />{" "}
            {/* ✅ ADD THIS */}
            <Route path="/timesheet-policies" element={<TimesheetPolicies />} />
            <Route path="/policy-allocation" element={<PolicyAllocation />} />
            {/* Time Attend */}
            <Route
              path="/time-attend"
              element={
                <ProtectedRoute>
                  <Navigate to="/time-attend/approvals?tab=comp_offs" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/time-attend/dashboard"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<TADashboard />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/time-attend/approvals"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<ApprovalsPage />)}
                </ProtectedRoute>
              }
            />
            {/* HR Allocation Routes */}
            <Route
              path="/hr-allocation"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  <Navigate to="/hr-allocation/locations" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hr-allocation/locations"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  {withLeaveLayout(<HRAllocation />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/hr-allocation/branches"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  {withLeaveLayout(<HRAllocation />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/hr-allocation/assign"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  {withLeaveLayout(<HRAllocation />)}
                </ProtectedRoute>
              }
            />
            // Type Management Routes
            <Route
              path="/type-management"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  <Navigate to="/type-management/time-types" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/type-management/time-types"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  {withLeaveLayout(<TypeManagement />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/type-management/worker-types"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  {withLeaveLayout(<TypeManagement />)}
                </ProtectedRoute>
              }
            />


             {/* ✅ ADD THESE NEW ROUTES: */}
            {/* Probation & Notice Period Routes */}
            <Route
              path="/probation-notice-management"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  <Navigate to="/probation-notice-management/probation-policy" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/probation-notice-management/probation-policy"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  {withLeaveLayout(<ProbationNoticePeriod />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/probation-notice-management/notice-period"
              element={
                <ProtectedRoute allowedRoles={["admin", "hr"]}>
                  {withLeaveLayout(<ProbationNoticePeriod />)}
                </ProtectedRoute>
              }
            />
            
            {/* Leave parent + nested routes */}
            <Route
              path="/time-attend/leave"
              element={
                <ProtectedRoute>{withLeaveLayout(<TALeave />)}</ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="plans" replace />} />
              <Route path="plans" element={<LeavePlans />} />
              <Route path="types" element={<LeaveTypes />} />
              <Route path="balances" element={<LeaveBalancesAdmin />} />
              {/* 🔥 NEW: Rules editor sandbox that opens the drawer */}
              <Route path="rules" element={<LeavePlanTypesPanel />} />
            </Route>
            <Route
              path="/time-attend/reports"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<TAReports />)}
                </ProtectedRoute>
              }
            />
            <Route
              path="/time-attend/settings"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<TASettings />)}
                </ProtectedRoute>
              }
            />
            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/login" replace />} />
            <Route path="/time-attend" element={<ShiftManagement />} />
            <Route
              path="/time-attend/shift-management"
              element={
                <ProtectedRoute>
                  {withLeaveLayout(<ShiftManagement />)}
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
