

// import React, { useState, useEffect } from "react";
// import { useParams, useLocation, Link } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";

// // --- ICONS ---
// const CalendarIcon = () => (
//   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
//     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//     <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
//     <line x1="16" y1="2" x2="16" y2="6"></line>
//     <line x1="8" y1="2" x2="8" y2="6"></line>
//     <line x1="3" y1="10" x2="21" y2="10"></line>
//   </svg>
// );
// const CheckCircleIcon = () => (
//   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
//     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//     <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
//     <polyline points="22 4 12 14.01 9 11.01"></polyline>
//   </svg>
// );
// const AwayIcon = () => (
//   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
//     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//     <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
//     <path d="M8 14h8"></path>
//   </svg>
// );
// const HolidayIcon = () => (
//   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
//     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//     <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
//   </svg>
// );

// // --- STYLES ---
// const ComponentStyles = () => (
//   <style>{`
//     @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
//     :root {
//       --bg-primary: #ffffff;
//       --bg-secondary: #f7f8fa;
//       --border-color: #eef0f3;
//       --text-primary: #1a202c;
//       --text-secondary: #6b7280;
//       --accent-primary: #4f46e5;
//     }
//     .attendance-container { max-width: 800px; margin: 2rem auto; padding: 2rem; background: var(--bg-primary);
//       border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.07); border: 1px solid var(--border-color);
//       font-family: 'Inter', sans-serif; }
//     .attendance-header { display: flex; justify-content: space-between; align-items: center;
//       margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--border-color);
//       flex-wrap: wrap; gap: 1rem; }
//     .attendance-header h2 { margin: 0; color: var(--text-primary); font-size: 1.75rem; font-weight: 700; }
//     .header-controls { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
//     .date-picker-wrapper { position: relative; display: flex; align-items: center; }
//     .date-picker-wrapper svg { position: absolute; left: 0.75rem; color: var(--text-secondary); width: 20px; height: 20px; }
//     .date-picker { padding: 0.6rem 0.75rem 0.6rem 2.5rem; border: 1px solid var(--border-color);
//       border-radius: 8px; font-size: 1rem; font-weight: 500; color: var(--text-primary); background: #fff; }
//     .stats-summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
//       gap: 1.5rem; margin-bottom: 2.5rem; }
//     .stat-card { background: var(--bg-secondary); padding: 1.5rem; border-radius: 10px;
//       display: flex; align-items: center; gap: 1rem; border: 1px solid var(--border-color); }
//     .stat-card-icon { flex-shrink: 0; padding: 0.75rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
//     .icon-worked { color: #10b981; background: #e7f8f3; }
//     .icon-leave { color: #f43f5e; background: #feeced; }
//     .icon-holiday { color: #3b82f6; background: #e9f2ff; }
//     .icon-total { color: #8b5cf6; background: #f3eefd; }
//     .daily-breakdown ul { list-style: none; padding: 0; margin: 0; border: 1px solid var(--border-color);
//       border-radius: 10px; overflow: hidden; }
//     .log-header { display: flex; justify-content: space-between; font-weight: 600; color: var(--text-secondary);
//       padding: 0.75rem 1.5rem; background: var(--bg-secondary); font-size: 0.8rem; text-transform: uppercase; }
//     .log-item { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem;
//       border-bottom: 1px solid var(--border-color); }
//     .log-date { color: var(--text-primary); font-weight: 500; }
//     .log-status { font-weight: 600; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.85rem; }
//     .status-present { background: #def7ec; color: #047857; }
//     .status-leave { background: #fee2e2; color: #b91c1c; }
//     .status-holiday { background: #dbeafe; color: #1e40af; }
//     .status-weekend { background: #f3f4f6; color: #4b5563; }
//     .status-no-time-entries-logged { background: #fefce8; color: #854d0e; font-size: 0.8rem; }
//   `}</style>
// );

// const AttendanceLog = () => {
//   const [attendanceData, setAttendanceData] = useState(null);
//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [isLoading, setIsLoading] = useState(true);
//   const [headerTitle, setHeaderTitle] = useState("");

//   const { empId: paramEmpId } = useParams();
//   const location = useLocation();
//   const { user } = useAuth();

//   const loggedInEmpId = user?.emp_id;
//   const empIdToFetch = paramEmpId || loggedInEmpId;
//   const isMyAttendanceView =
//     location.pathname === "/attendance/my" || empIdToFetch === loggedInEmpId;

//   useEffect(() => {
//     if (!empIdToFetch) return;
//     const fetchAttendance = async () => {
//       setIsLoading(true);
//       const year = selectedDate.getFullYear();
//       const month = selectedDate.getMonth() + 1;
//       try {
//         const res = await fetch(
//           `http://localhost:5550/api/attendance/summary/${empIdToFetch}/${year}/${month}`
//         );
//         if (!res.ok) throw new Error("Failed to fetch attendance");
//         const data = await res.json();
//         setAttendanceData(data);
//         setHeaderTitle(isMyAttendanceView ? "My Attendance" : `Attendance: ${empIdToFetch}`);
//       } catch (err) {
//         console.error("Error fetching attendance:", err);
//       } finally {
//         setIsLoading(false);
//       }
//     };
//     fetchAttendance();
//   }, [selectedDate, empIdToFetch, isMyAttendanceView]);

//   const handleDateChange = (e) => {
//     const [year, month] = e.target.value.split("-");
//     setSelectedDate(new Date(year, month - 1, 1));
//   };

//   const formatDate = (dateStr) => {
//     if (!dateStr) return "";
//     const d = new Date(dateStr);
//     return d.toLocaleDateString("en-US", {
//       day: "2-digit",
//       weekday: "short",
//       timeZone: "UTC",
//     });
//   };

//   const formatStatusForCss = (status) =>
//     status ? status.toLowerCase().replace(/\s+/g, "-") : "";

//   return (
//     <>
//       <ComponentStyles />
//       <div className="attendance-container">
//         <div className="attendance-header">
//           <h2>{headerTitle}</h2>
//           <div className="header-controls">
//             {!isMyAttendanceView && (
//               <Link
//                 to="/attendance/team"
//                 style={{
//                   marginRight: "1rem",
//                   textDecoration: "none",
//                   color: "var(--accent-primary)",
//                 }}
//               >
//                 &larr; Back to Team
//               </Link>
//             )}
//             <div className="date-picker-wrapper">
//               <CalendarIcon />
//               <input
//                 type="month"
//                 value={selectedDate.toISOString().slice(0, 7)}
//                 onChange={handleDateChange}
//                 className="date-picker"
//               />
//             </div>
//           </div>
//         </div>

//         {isLoading && <p>Loading attendance...</p>}

//         {attendanceData && !isLoading && (
//           <>
//             {/* --- Stats Summary --- */}
//             {attendanceData.calculation && (
//               <div className="stats-summary">
//                 <div className="stat-card">
//                   <div className="stat-card-icon icon-worked">
//                     <CheckCircleIcon />
//                   </div>
//                   <div>
//                     <span className="stat-value">{attendanceData.calculation.daysWorked}</span>
//                     <span className="stat-label">Days Worked</span>
//                   </div>
//                 </div>
//                 <div className="stat-card">
//                   <div className="stat-card-icon icon-leave">
//                     <AwayIcon />
//                   </div>
//                   <div>
//                     <span className="stat-value">{attendanceData.calculation.approvedLeaveDays}</span>
//                     <span className="stat-label">On Leave</span>
//                   </div>
//                 </div>
//                 <div className="stat-card">
//                   <div className="stat-card-icon icon-holiday">
//                     <HolidayIcon />
//                   </div>
//                   <div>
//                     <span className="stat-value">{attendanceData.calculation.holidaysOnWeekdays}</span>
//                     <span className="stat-label">Holidays</span>
//                   </div>
//                 </div>
//                 <div className="stat-card">
//                   <div className="stat-card-icon icon-total">
//                     <CalendarIcon />
//                   </div>
//                   <div>
//                     <span className="stat-value">{attendanceData.calculation.finalWorkingDays}</span>
//                     <span className="stat-label">Total Working Days</span>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* --- Daily Breakdown --- */}
//             <div className="daily-breakdown">
//               <ul>
//                 <div className="log-header">
//                   <span>Date</span>
//                   <span>Status</span>
//                 </div>
//                 {attendanceData.dailyBreakdown.map((day) => (
//                   <li key={day.date} className="log-item">
//                     <span className="log-date">{formatDate(day.date)}</span>
//                     {day.status && (
//                       <span className={`log-status status-${formatStatusForCss(day.status)}`}>
//                         {day.status}
//                       </span>
//                     )}
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </>
//         )}
//       </div>
//     </>
//   );
// };

// export default AttendanceLog;






import React, { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// --- ICONS ---
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);
const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);
const AwayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <path d="M8 14h8"></path>
  </svg>
);
const HolidayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
  </svg>
);

// --- STYLES ---
const ComponentStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    :root {
      --bg-primary: #ffffff;
      --bg-secondary: #f7f8fa;
      --border-color: #eef0f3;
      --text-primary: #1a202c;
      --text-secondary: #6b7280;
      --accent-primary: #4f46e5;
    }
    .attendance-container { max-width: 800px; margin: 2rem auto; padding: 2rem; background: var(--bg-primary);
      border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.07); border: 1px solid var(--border-color);
      font-family: 'Inter', sans-serif; }
    .attendance-header { display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--border-color);
      flex-wrap: wrap; gap: 1rem; }
    .attendance-header h2 { margin: 0; color: var(--text-primary); font-size: 1.75rem; font-weight: 700; }
    .header-controls { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .date-picker-wrapper { position: relative; display: flex; align-items: center; }
    .date-picker-wrapper svg { position: absolute; left: 0.75rem; color: var(--text-secondary); width: 20px; height: 20px; }
    .date-picker { padding: 0.6rem 0.75rem 0.6rem 2.5rem; border: 1px solid var(--border-color);
      border-radius: 8px; font-size: 1rem; font-weight: 500; color: var(--text-primary); background: #fff; }
    .stats-summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1.5rem; margin-bottom: 2.5rem; }
    .stat-card { background: var(--bg-secondary); padding: 1.5rem; border-radius: 10px;
      display: flex; align-items: center; gap: 1rem; border: 1px solid var(--border-color); }
    .stat-card-icon { flex-shrink: 0; padding: 0.75rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
    .icon-worked { color: #10b981; background: #e7f8f3; }
    .icon-leave { color: #f43f5e; background: #feeced; }
    .icon-holiday { color: #3b82f6; background: #e9f2ff; }
    .icon-total { color: #8b5cf6; background: #f3eefd; }
    .daily-breakdown ul { list-style: none; padding: 0; margin: 0; border: 1px solid var(--border-color);
      border-radius: 10px; overflow: hidden; }
    .log-header { display: flex; justify-content: space-between; font-weight: 600; color: var(--text-secondary);
      padding: 0.75rem 1.5rem; background: var(--bg-secondary); font-size: 0.8rem; text-transform: uppercase; }
    .log-item { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem;
      border-bottom: 1px solid var(--border-color); }
    .log-date { color: var(--text-primary); font-weight: 500; }
    .log-status { font-weight: 600; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.85rem; }
    .status-present { background: #def7ec; color: #047857; }
    .status-leave { background: #fee2e2; color: #b91c1c; }
    .status-holiday { background: #dbeafe; color: #1e40af; }
    .status-weekend { background: #f3f4f6; color: #4b5563; }
    .status-no-time-entries-logged { background: #fefce8; color: #854d0e; font-size: 0.8rem; }
  `}</style>
);

const AttendanceLog = () => {
  const [attendanceData, setAttendanceData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date("2025-10-01"));
  const [loading, setLoading] = useState(false);
  const [headerTitle, setHeaderTitle] = useState("");

  const { empId: paramEmpId } = useParams();
  const location = useLocation();
  const { user } = useAuth();

  const loggedInEmpId = user?.emp_id;
  const empIdToFetch = paramEmpId || loggedInEmpId;
  const isMyAttendanceView =
    location.pathname === "/attendance/my" || empIdToFetch === loggedInEmpId;

  // ✅ Merged fetch logic
  const fetchAttendance = async (date) => {
    if (!empIdToFetch) return;
    setLoading(true);

    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    try {
      const response = await fetch(
        `http://localhost:5550/api/attendance/${empIdToFetch}/${year}/${month}`
      );

      if (!response.ok) throw new Error("Failed to fetch attendance");

      const data = await response.json();
      setAttendanceData(data);
      setHeaderTitle(isMyAttendanceView ? "My Attendance" : `Attendance: ${empIdToFetch}`);
    } catch (err) {
      console.error("Error fetching attendance:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance(selectedDate);
  }, [selectedDate, empIdToFetch]);

  const handleDateChange = (e) => {
    const [year, month] = e.target.value.split("-");
    setSelectedDate(new Date(Date.UTC(year, month - 1, 1)));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      day: "2-digit",
      weekday: "short",
      timeZone: "UTC",
    });
  };

  const formatStatusForCss = (status) =>
    status ? status.toLowerCase().replace(/\s+/g, "-") : "";

  return (
    <>
      <ComponentStyles />
      <div className="attendance-container">
        <div className="attendance-header">
          <h2>{headerTitle}</h2>
          <div className="header-controls">
            {!isMyAttendanceView && (
              <Link
                to="/attendance/team"
                style={{
                  marginRight: "1rem",
                  textDecoration: "none",
                  color: "var(--accent-primary)",
                }}
              >
                &larr; Back to Team
              </Link>
            )}
            <div className="date-picker-wrapper">
              <CalendarIcon />
              <input
                type="month"
                value={selectedDate.toISOString().slice(0, 7)}
                onChange={handleDateChange}
                className="date-picker"
              />
            </div>
          </div>
        </div>

        {loading && <p>Loading attendance...</p>}

        {attendanceData && !loading && (
          <>
            {/* --- Stats Summary --- */}
            {attendanceData.calculation && (
              <div className="stats-summary">
                <div className="stat-card">
                  <div className="stat-card-icon icon-worked">
                    <CheckCircleIcon />
                  </div>
                  <div>
                    <span className="stat-value">{attendanceData.calculation.daysWorked}</span>
                    <span className="stat-label">Days Worked</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-card-icon icon-leave">
                    <AwayIcon />
                  </div>
                  <div>
                    <span className="stat-value">{attendanceData.calculation.approvedLeaveDays}</span>
                    <span className="stat-label">On Leave</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-card-icon icon-holiday">
                    <HolidayIcon />
                  </div>
                  <div>
                    <span className="stat-value">{attendanceData.calculation.holidaysOnWeekdays}</span>
                    <span className="stat-label">Holidays</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-card-icon icon-total">
                    <CalendarIcon />
                  </div>
                  <div>
                    <span className="stat-value">{attendanceData.calculation.finalWorkingDays}</span>
                    <span className="stat-label">Total Working Days</span>
                  </div>
                </div>
              </div>
            )}

            {/* --- Daily Breakdown --- */}
            <div className="daily-breakdown">
              <ul>
                <div className="log-header">
                  <span>Date</span>
                  <span>Status</span>
                </div>
                {attendanceData.dailyBreakdown.map((day) => (
                  <li key={day.date} className="log-item">
                    <span className="log-date">{formatDate(day.date)}</span>
                    {day.status && (
                      <span className={`log-status status-${formatStatusForCss(day.status)}`}>
                        {day.status}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default AttendanceLog;

