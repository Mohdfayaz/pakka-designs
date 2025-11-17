// import React, { useState, useEffect } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import {
//   FaHome,
//   FaUser,
//   FaTachometerAlt,
//   FaUsers,
//   FaProjectDiagram,
//   FaClock,
//   FaInbox,
//   FaCalendarCheck,
//   FaCalendarAlt,
//   FaChevronDown,
//   FaChevronRight,
//   FaLaptop,
// } from "react-icons/fa";
// import { BiAlarm } from "react-icons/bi"; // ✅ ADDED
// import logo from "../assets/s2logo.png";
// import { useAuth } from "../context/AuthContext";
// import { timesheetAPI } from "../api/timesheetApi";

// const Sidebar = () => {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [openSubmenu, setOpenSubmenu] = useState(null);
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { user, isEmployee } = useAuth();
//   const [unread, setUnread] = useState(0);

//   useEffect(() => {
//     let mounted = true;
//     const fetchCount = async () => {
//       try {
//         if (user?.emp_id) {
//           const resp = await timesheetAPI.getInboxCount(user.emp_id);
//           if (mounted) setUnread(resp.unread || 0);
//         }
//       } catch (e) {
//         console.error("Inbox count error:", e);
//       }
//     };
//     fetchCount();
//     return () => {
//       mounted = false;
//     };
//   }, [user]);

//   // ✅ ADDED: Role-based access control
//   const role = String(user?.role || "").toLowerCase();
//   const isEmp =
//     (role && ["employee", "reporting_manager"].includes(role)) ||
//     (typeof isEmployee === "function" ? isEmployee() : isEmployee);

//   const hiddenForEmployeePaths = new Set(["/basic-details", "/profile"]);
//   const TIME_ATTEND_PATH = "/time-attend"; // ✅ ADDED

//   // ✅ YOUR ORIGINAL MENU ITEMS + MISSING FEATURES
//   const menuItems = [
//     { path: "/home", label: "Home", icon: <FaHome size={20} /> },
//     {
//       path: "/dashboard",
//       label: "Dashboard",
//       icon: <FaTachometerAlt size={20} />,
//     },
//     {
//       path: "/timesheet",
//       label: "Submit Timesheet",
//       icon: <FaClock size={20} />,
//     },
//     // ✅ KEPT: Your original Add Employee
//     {
//       path: "/basic-details",
//       label: "Add Employee",
//       icon: <FaUser size={20} />,
//     },
//     // ✅ KEPT: Your original View Other Profiles
//     {
//       path: "/profile",
//       label: "View Other Profiles",
//       icon: <FaUsers size={20} />,
//     },
//     {
//       path: "/pakka-frontend",
//       label: "Project Management",
//       icon: <FaProjectDiagram size={20} />,
//     },
//     {
//       path: "/leave",
//       label: "Request Leave",
//       icon: <FaCalendarCheck size={20} />,
//     },
//     {
//       path: "/device",
//       label: "Laptop Management",
//       icon: <FaLaptop size={20} />,
//     },
//     {
//       path: "/inbox",
//       label: "Inbox",
//       icon: <FaInbox size={20} />,
//       badge: unread,
//     },
//     {
//       label: "Attendance",
//       icon: <FaCalendarAlt size={20} />,
//       path: "/attendance",
//       subItems: [
//         { path: "/attendance/my", label: "My Attendance" },
//         { path: "/attendance/team", label: "View Other Attendance" },
//       ],
//     },
//     // ✅ ADDED: Time Attend submenu (MISSING FEATURE)
//     {
//       label: "Time Attend",
//       icon: <BiAlarm size={20} />,
//       path: TIME_ATTEND_PATH,
//       subItems: [
//         { path: "/time-attend/dashboard", label: "Dashboard" },
//         { path: "/time-attend/approvals", label: "Approvals" },
//         { path: "/time-attend/leave", label: "Leave" },
//         { path: "/time-attend/reports", label: "Reports" },
//         { path: "/time-attend/settings", label: "Settings" },
//       ],
//     },
//     // ✅ KEPT: Your My Team section
//     {
//       label: "My Team",
//       icon: <FaUsers size={20} />,
//       path: "/my-team",
//       adminOnly: true,
//       subItems: [
//         { path: "/my-team/timesheet-approvals", label: "Timesheet Approvals" },
//         { path: "/my-team/project-time", label: "Project Time" },
//       ],
//     },
//     // ✅ KEPT: Your Project section
//     {
//       label: "Project",
//       icon: <FaProjectDiagram size={20} />,
//       path: "/project",
//       subItems: [
//         { path: "/timesheet-policies", label: "Policies" },
//         { path: "/policy-allocation", label: "Policy Allocation" },
//         { path: "/project-settings", label: "Settings" },
//       ],
//     },
//   ];

//   const visibleMenuItems = isEmp
//     ? menuItems.filter(
//         (mi) => !mi.path || (!hiddenForEmployeePaths.has(mi.path) && !mi.adminOnly)
//       )
//     : menuItems;

//   const isActive = (path) =>
//     !!path && (location.pathname === path || location.pathname.startsWith(path + "/"));

//   const handleMenuClick = (item) => {
//     if (item.subItems) {
//       setOpenSubmenu(openSubmenu === item.path ? null : item.path);
//     } else if (item.path) {
//       navigate(item.path);
//     }
//   };

//   // ✅ ADDED: Auto-expand submenu based on current route (MISSING FEATURE)
//   useEffect(() => {
//     const inAttendance = location.pathname.startsWith("/attendance");
//     const inTimeAttend = location.pathname.startsWith("/time-attend");
//     const inMyTeam = location.pathname.startsWith("/my-team");
//     const inProject = location.pathname.startsWith("/project") ||
//                       location.pathname.startsWith("/timesheet-policies") ||
//                       location.pathname.startsWith("/policy-allocation") ||
//                       location.pathname.startsWith("/project-settings");

//     if (inAttendance) setOpenSubmenu("/attendance");
//     else if (inTimeAttend) setOpenSubmenu(TIME_ATTEND_PATH);
//     else if (inMyTeam) setOpenSubmenu("/my-team");
//     else if (inProject) setOpenSubmenu("/project");
//   }, [location.pathname]);

//   return (
//     <>
//       <aside
//         className={`fixed md:relative inset-y-0 left-0 w-64 h-screen bg-black text-white z-40
//           flex flex-col transform transition-transform duration-300 ease-in-out
//           ${
//             isMobileMenuOpen
//               ? "translate-x-0"
//               : "-translate-x-full md:translate-x-0"
//           }`}
//       >
//         <div className="p-6 text-center border-b border-white/10">
//           <img src={logo} alt="S2 Logo" className="mx-auto mb-2 h-12 w-auto" />
//         </div>

//         <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
//           {visibleMenuItems.map((item) => (
//             <div key={item.path || item.label}>
//               <div
//                 onClick={() => handleMenuClick(item)}
//                 className={`flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 transition-all cursor-pointer ${
//                   item.path && isActive(item.path) ? "bg-white/5" : ""
//                 }`}
//               >
//                 {item.icon}
//                 <span className="flex-1">{item.label}</span>

//                 {/* ✅ FIXED: Badge display logic */}
//                 {typeof item.badge === "number" && item.badge > 0 && (
//                   <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
//                     {item.badge}
//                   </span>
//                 )}

//                 {item.subItems && (
//                   <span className="ml-auto">
//                     {openSubmenu === item.path ? (
//                       <FaChevronDown size={14} />
//                     ) : (
//                       <FaChevronRight size={14} />
//                     )}
//                   </span>
//                 )}
//               </div>

//               {item.subItems && openSubmenu === item.path && (
//                 <div className="ml-8 mt-1 flex flex-col gap-1">
//                   {item.subItems.map((subItem) => (
//                     <Link
//                       key={subItem.path}
//                       to={subItem.path}
//                       className={`px-3 py-2 rounded-md hover:bg-white/5 transition-all text-sm ${
//                         location.pathname === subItem.path
//                           ? "bg-white/10 text-white"
//                           : "text-gray-400"
//                       }`}
//                     >
//                       {subItem.label}
//                     </Link>
//                   ))}
//                 </div>
//               )}
//             </div>
//           ))}
//         </nav>

//         <div className="p-4 border-t border-white/10 text-xs text-gray-400">
//           Employee Management System
//         </div>
//       </aside>
//     </>
//   );
// };

// export default Sidebar;

import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaUser,
  FaTachometerAlt,
  FaUsers,
  FaProjectDiagram,
  FaClock,
  FaInbox,
  FaCalendarCheck,
  FaCalendarAlt,
  FaChevronDown,
  FaChevronRight,
  FaLaptop,
  FaClipboardList, // NEW: Icon for My Tasks
} from "react-icons/fa";
import { BiAlarm } from "react-icons/bi"; // Icon for Time Attend (from first code)
import logo from "../assets/s2logo.png";
import { useAuth } from "../context/AuthContext";
import { timesheetAPI } from "../api/timesheetApi";

// --- Submenu Hook for smooth animation (from second code) ---
const useSubmenuAnimation = (isOpen) => {
  const contentRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      // Use requestAnimationFrame for better performance on DOM updates
      const updateHeight = () => {
        setHeight(isOpen ? contentRef.current.scrollHeight : 0);
      };
      // A slight delay might be needed for initial render when using scrollHeight
      const timer = setTimeout(updateHeight, 50);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]); // Recalculate height when isOpen changes

  return { contentRef, height };
};

const Sidebar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isEmployee } = useAuth();
  const [unread, setUnread] = useState(0);

  // Fetch unread inbox count
  useEffect(() => {
    let mounted = true;
    const fetchCount = async () => {
      try {
        if (user?.emp_id) {
          const resp = await timesheetAPI.getInboxCount(user.emp_id);
          if (mounted) setUnread(resp.unread || 0);
        }
      } catch (e) {
        console.error("Inbox count error:", e);
      }
    };
    fetchCount();
    return () => {
      mounted = false;
    };
  }, [user]);

  // --- Role-based access control logic ---
  const role = String(user?.role || "").toLowerCase();
  const isEmp =
    (role && ["employee", "reporting_manager"].includes(role)) ||
    (typeof isEmployee === "function" ? isEmployee() : isEmployee);

  const hiddenForEmployeePaths = new Set(["/basic-details", "/profile"]);
  const TIME_ATTEND_PATH = "/time-attend";

  // --- Menu Item Definition (Merged and Updated) ---
  const menuItems = [
    { path: "/home", label: "Home", icon: <FaHome size={20} /> },
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: <FaTachometerAlt size={20} />,
    },
    // NEW: My Tasks Item (from second code)
    // {
    //   path: "/mytasks",
    //   label: "My Tasks",
    //   icon: <FaClipboardList size={20} />,
    // },
    {
      path: "/timesheet",
      label: "Submit Timesheet",
      icon: <FaClock size={20} />,
    },

    // NEW: My Tasks Item
    {
      path: "/mytasks",
      label: "My Tasks",
      icon: <FaClipboardList size={20} />,
    },
    // Admin Only
    {
      path: "/basic-details",
      label: "Add Employee",
      icon: <FaUser size={20} />,
      adminOnly: true, // Added adminOnly for consistency
    },
    // Admin Only
    {
      path: "/profile",
      label: "View Other Profiles",
      icon: <FaUsers size={20} />,
      adminOnly: true, // Added adminOnly for consistency
    },
    {
      path: "/pakka-frontend",
      label: "Project Management",
      icon: <FaProjectDiagram size={20} />,
    },
    {
      path: "/leave",
      label: "Request Leave",
      icon: <FaCalendarCheck size={20} />,
    },
    {
      path: "/device",
      label: "Laptop Management",
      icon: <FaLaptop size={20} />,
    },
    {
      path: "/inbox",
      label: "Inbox",
      icon: <FaInbox size={20} />,
      badge: unread,
    },
    // Attendance Submenu (from first code)
    {
      label: "Attendance",
      icon: <FaCalendarAlt size={20} />,
      path: "/attendance",
      subItems: [
        { path: "/attendance/my", label: "My Attendance" },
        { path: "/attendance/team", label: "View Other Attendance" },
      ],
    },
    // Time Attend submenu (from first code) - UPDATED with Shift Management
    {
      label: "Time Attend",
      icon: <BiAlarm size={20} />,
      path: TIME_ATTEND_PATH,
      subItems: [
        { path: "/time-attend/dashboard", label: "Dashboard" },
        { path: "/time-attend/approvals", label: "Approvals" },
        { path: "/time-attend/leave", label: "Leave" },
        { path: "/time-attend/reports", label: "Reports" },
        { path: "/time-attend/settings", label: "Settings" },
        // ✅ ADDED: Shift Management
        { path: "/time-attend/shift-management", label: "Shift Management" },
      ],
    },
    // My Team Submenu (from first code)
    {
      label: "My Team",
      icon: <FaUsers size={20} />,
      path: "/my-team",
      // adminOnly: true, // Keep original role logic from first snippet
      subItems: [
        { path: "/my-team/timesheet-approvals", label: "Timesheet Approvals" },
        { path: "/my-team/project-time", label: "Project Time" },
        { path: "/my-team/employee-time", label: "Employee Time" }, // ✅ ADD THIS
      ],
    },
    // Project Submenu (from first code)
    {
      label: "Project",
      icon: <FaProjectDiagram size={20} />,
      path: "/project",
      subItems: [
        { path: "/timesheet-policies", label: "Policies" },
        { path: "/policy-allocation", label: "Policy Allocation" },
        { path: "/project-settings", label: "Settings" },
      ],
    },

    // HR Allocation submenu
    {
      label: "HR Allocation",
      icon: <FaUsers size={20} />,
      path: "/hr-allocation",
      subItems: [
        { path: "/hr-allocation/locations", label: "Manage Locations" },
        { path: "/hr-allocation/branches", label: "Manage Branches" },
        { path: "/hr-allocation/assign", label: "Assign HR" },
      ],
    },

    // Type Management submenu
    {
      label: "Type Management",
      icon: <FaClipboardList size={20} />,
      path: "/type-management",
      subItems: [
        { path: "/type-management/time-types", label: "Time Types" },
        { path: "/type-management/worker-types", label: "Worker Types" },
      ],
    },

    
    // ✅ ADD THIS NEW SUBMENU:
    // Probation & Notice Period submenu
    {
      label: "Probation & Notice Period",
      icon: <FaClipboardList size={20} />,
      path: "/probation-notice-management",
      subItems: [
        { path: "/probation-notice-management/probation-policy", label: "Probation Policies" },
        { path: "/probation-notice-management/notice-period", label: "Notice Periods" },
      ],
    },
  ];
  // --- End Menu Item Definition ---

  // --- Role-based filtering (from first code, using adminOnly) ---
  const visibleMenuItems = isEmp
    ? menuItems.filter(
        (mi) =>
          !mi.path || (!hiddenForEmployeePaths.has(mi.path) && !mi.adminOnly)
      )
    : menuItems;

  const isActive = (path) =>
    !!path &&
    (location.pathname === path || location.pathname.startsWith(path + "/"));

  const handleMenuClick = (item) => {
    if (item.subItems) {
      setOpenSubmenu(openSubmenu === item.path ? null : item.path);
    } else if (item.path) {
      navigate(item.path);
      setIsMobileMenuOpen(false); // Close mobile menu on click
    }
  };

  // --- Auto-expand submenu logic (from first code, simplified for merging) ---
  useEffect(() => {
    const checkAndSetSubmenu = (path, submenuPath) => {
      // Check if the current route is within the main path OR any of its subItems' paths
      const isSubmenuActive =
        menuItems
          .find((item) => item.path === path)
          ?.subItems?.some((subItem) =>
            location.pathname.startsWith(subItem.path)
          ) || location.pathname.startsWith(path + "/");

      return isSubmenuActive ? submenuPath : null;
    };

    let activeSubmenu = null;

    activeSubmenu = checkAndSetSubmenu("/attendance", "/attendance");
    if (!activeSubmenu)
      activeSubmenu = checkAndSetSubmenu(TIME_ATTEND_PATH, TIME_ATTEND_PATH);
    if (!activeSubmenu)
      activeSubmenu = checkAndSetSubmenu("/my-team", "/my-team");

    // Custom check for Project submenu due to flat paths
    const inProject =
      location.pathname.startsWith("/project") ||
      location.pathname.startsWith("/timesheet-policies") ||
      location.pathname.startsWith("/policy-allocation") ||
      location.pathname.startsWith("/project-settings");

    if (!activeSubmenu && inProject) activeSubmenu = "/project";

    setOpenSubmenu(activeSubmenu);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // --- Submenu animation setup for ALL submenus (using the hook from the second code) ---
  const submenuRefs = visibleMenuItems
    .filter((item) => item.subItems)
    .reduce((acc, item) => {
      // Dynamically create a hook call for each submenu parent
      const { contentRef, height } = useSubmenuAnimation(
        openSubmenu === item.path
      );
      acc[item.path] = { contentRef, height };
      return acc;
    }, {});

  return (
    <>
      {/* Mobile Overlay (from second code) */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      <aside
        className={`fixed md:relative inset-y-0 left-0 w-64 h-screen bg-gray-900 text-white z-40
          flex flex-col transform transition-transform duration-300 ease-in-out
          ${
            isMobileMenuOpen
              ? "translate-x-0 shadow-xl" // Improved mobile styling from second code
              : "-translate-x-full md:translate-x-0"
          }`}
      >
        <div className="p-6 text-center border-b border-white/10">
          <img src={logo} alt="S2 Logo" className="mx-auto mb-2 h-12 w-auto" />
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {visibleMenuItems.map((item) => {
            const isSubmenuParent = !!item.subItems;
            const isOpen = openSubmenu === item.path;
            const { contentRef, height } = submenuRefs[item.path] || {}; // Get the dynamic ref/height

            return (
              <div key={item.path || item.label}>
                {/* Main Menu Item (using improved styling from second code) */}
                <div
                  onClick={() => handleMenuClick(item)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors duration-200 cursor-pointer text-sm font-medium 
                    ${
                      item.path && isActive(item.path)
                        ? "bg-white/10 text-emerald-400"
                        : "text-gray-200"
                    }`}
                >
                  {item.icon}
                  <span className="flex-1">{item.label}</span>

                  {/* Badge display (improved from second code) */}
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                      {item.badge}
                    </span>
                  )}

                  {/* Chevron icon (improved from second code) */}
                  {item.subItems && (
                    <span className="ml-auto transition-transform duration-300">
                      {isOpen ? (
                        <FaChevronDown size={12} />
                      ) : (
                        <FaChevronRight size={12} />
                      )}
                    </span>
                  )}
                </div>

                {/* Submenu Items with smooth animation (from second code) */}
                {isSubmenuParent && (
                  <div
                    style={{ height: `${height}px` }}
                    className="overflow-hidden transition-all duration-300 ease-in-out" // Changed to transition-all
                  >
                    <div ref={contentRef} className="pt-1 pb-1">
                      <div className="ml-5 flex flex-col gap-1 border-l border-white/20 pl-3">
                        {item.subItems.map((subItem) => (
                          <Link
                            key={subItem.path}
                            to={subItem.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`px-3 py-1.5 rounded-md hover:bg-white/10 transition-colors duration-200 text-xs 
                              ${
                                location.pathname === subItem.path
                                  ? "bg-white/10 text-emerald-300 font-semibold"
                                  : "text-gray-400"
                              }`}
                          >
                            {subItem.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-gray-400">
          Employee Management System
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
