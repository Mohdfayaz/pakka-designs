

// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import { FaArrowRight } from 'react-icons/fa';

// // --- STYLES FOR THE CARDS ---
// const ComponentStyles = () => (
//     <style>{`
//         /* ... Your new, beautiful CSS for the cards ... */
//         :root {
//             --accent-primary: #4f46e5;
//             --accent-secondary: #7c3aed;
//             --text-primary: #1a202c;
//             --text-secondary: #4a5568;
//             --bg-subtle: #f8f9fa;
//             --border-color: #eef0f3;
//             --card-bg: #ffffff;
//         }
//         .employee-selection-container { max-width: 1200px; margin: 2rem auto; padding: 1rem; background-color: var(--bg-subtle); border-radius: 16px; }
//         .employee-selection-container h1 { font-size: 2.25rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.5rem; }
//         .page-subtitle { font-size: 1rem; color: var(--text-secondary); margin-bottom: 2.5rem; }
//         .employee-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 2rem; }
//         .employee-card { background-color: var(--card-bg); border-radius: 12px; border: 1px solid var(--border-color); text-decoration: none; color: inherit; transition: transform 0.3s ease, box-shadow 0.3s ease; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; padding: 1.5rem; min-height: 150px; }
//         .employee-card::before { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 4px; background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary)); transition: left 0.4s ease-in-out; }
//         .employee-card:hover { transform: translateY(-8px); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08); }
//         .employee-card:hover::before { left: 0; }
//         .card-content { text-align: left; }
//         .status-indicator { position: absolute; top: 1rem; right: 1rem; width: 10px; height: 10px; background-color: #2ecc71; border-radius: 50%; border: 2px solid var(--card-bg); }
//         .employee-name { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); margin: 0; margin-bottom: 0.5rem; }
//         .employee-role { font-size: 0.875rem; font-weight: 500; color: var(--accent-primary); background-color: #eef2ff; padding: 0.25rem 0.75rem; border-radius: 12px; display: inline-block; }
//         .card-footer { margin-top: 1.5rem; display: flex; align-items: center; justify-content: space-between; color: var(--accent-primary); font-weight: 500; font-size: 0.9rem; opacity: 0; transform: translateY(10px); transition: opacity 0.3s ease, transform 0.3s ease; }
//         .employee-card:hover .card-footer { opacity: 1; transform: translateY(0); }
//         .loading-message, .error-message { text-align: center; padding: 4rem; font-size: 1.2rem; color: var(--text-secondary); }
//     `}</style>
// );

// const EmployeeSelection = () => {
//     const [employees, setEmployees] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [error, setError] = useState(null);
//     const { user } = useAuth();
//     const loggedInEmpId = user?.emp_id;

//     useEffect(() => {
//         const fetchEmployees = async () => {
//             try {
//                 const response = await fetch('http://localhost:5550/api/attendance/employees');
//                 if (!response.ok) throw new Error('Network response was not ok');
//                 const data = await response.json();
//                 const filteredEmployees = data.filter(emp => emp.emp_id !== loggedInEmpId);
//                 setEmployees(filteredEmployees);
//             } catch (err) {
//                 console.error("Failed to fetch employees:", err);
//                 setError("Could not load employee data. Please try again later.");
//             } finally {
//                 setIsLoading(false);
//             }
//         };
//         fetchEmployees();
//     }, [loggedInEmpId]);

//     if (isLoading) return <div className="loading-message">Loading Employees...</div>;
//     if (error) return <div className="error-message">{error}</div>;

//     return (
//         <>
//             <ComponentStyles />
//             <div className="employee-selection-container">
//                 <h1>View Team Attendance</h1>
//                 <p className="page-subtitle">Select an employee to view their detailed attendance report.</p>
//                 <div className="employee-grid">
//                     {employees.map((emp) => (
//                         // ✨ THIS IS THE CORRECTED LINE ✨
//                         <Link key={emp.emp_id} to={`/attendance/view/${emp.emp_id}`} className="employee-card">
//                             <div className="card-content">
//                                 <div className="status-indicator"></div>
//                                 <h3 className="employee-name">{emp.firstName} {emp.lastName}</h3>
//                                 <span className="employee-role">{emp.role || 'Employee'}</span>
//                             </div>
//                             <div className="card-footer">
//                                 <span>View Report</span>
//                                 <FaArrowRight />
//                             </div>
//                         </Link>
//                     ))}
//                 </div>
//             </div>
//         </>
//     );
// };

// export default EmployeeSelection;





import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaArrowRight } from 'react-icons/fa';

// --- STYLES FOR THE CARDS ---
const ComponentStyles = () => (
    <style>{`
        /* ... Your existing CSS is fine, no changes needed ... */
        :root {
            --accent-primary: #4f46e5;
            --accent-secondary: #7c3aed;
            --text-primary: #1a202c;
            --text-secondary: #4a5568;
            --bg-subtle: #f8f9fa;
            --border-color: #eef0f3;
            --card-bg: #ffffff;
        }
        .employee-selection-container { max-width: 1200px; margin: 2rem auto; padding: 1rem; background-color: var(--bg-subtle); border-radius: 16px; }
        .employee-selection-container h1 { font-size: 2.25rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.5rem; }
        .page-subtitle { font-size: 1rem; color: var(--text-secondary); margin-bottom: 2.5rem; }
        .employee-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 2rem; }
        .employee-card { background-color: var(--card-bg); border-radius: 12px; border: 1px solid var(--border-color); text-decoration: none; color: inherit; transition: transform 0.3s ease, box-shadow 0.3s ease; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; padding: 1.5rem; min-height: 150px; }
        .employee-card::before { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 4px; background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary)); transition: left 0.4s ease-in-out; }
        .employee-card:hover { transform: translateY(-8px); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08); }
        .employee-card:hover::before { left: 0; }
        .card-content { text-align: left; }
        .status-indicator { position: absolute; top: 1rem; right: 1rem; width: 10px; height: 10px; background-color: #2ecc71; border-radius: 50%; border: 2px solid var(--card-bg); }
        .employee-name { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); margin: 0; margin-bottom: 0.5rem; }
        .employee-role { font-size: 0.875rem; font-weight: 500; color: var(--accent-primary); background-color: #eef2ff; padding: 0.25rem 0.75rem; border-radius: 12px; display: inline-block; }
        .card-footer { margin-top: 1.5rem; display: flex; align-items: center; justify-content: space-between; color: var(--accent-primary); font-weight: 500; font-size: 0.9rem; opacity: 0; transform: translateY(10px); transition: opacity 0.3s ease, transform 0.3s ease; }
        .employee-card:hover .card-footer { opacity: 1; transform: translateY(0); }
        .loading-message, .error-message { text-align: center; padding: 4rem; font-size: 1.2rem; color: var(--text-secondary); }
    `}</style>
);

const EmployeeSelection = () => {
    const [employees, setEmployees] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();
    const loggedInEmpId = user?.emp_id;

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                // This URL is correct.
                const response = await fetch('http://localhost:5550/api/attendance/employees');
                if (!response.ok) throw new Error('Network response was not ok');
                const data = await response.json();
                const filteredEmployees = data.filter(emp => emp.emp_id !== loggedInEmpId);
                setEmployees(filteredEmployees);
            } catch (err) {
                console.error("Failed to fetch employees:", err);
                setError("Could not load employee data. Please try again later.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchEmployees();
    }, [loggedInEmpId]);

    if (isLoading) return <div className="loading-message">Loading Employees...</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <>
            <ComponentStyles />
            <div className="employee-selection-container">
                <h1>View Team Attendance</h1>
                <p className="page-subtitle">Select an employee to view their detailed attendance report.</p>
                <div className="employee-grid">
                    {employees.map((emp) => (
                        <Link key={emp.emp_id} to={`/attendance/view/${emp.emp_id}`} className="employee-card">
                            <div className="card-content">
                                <div className="status-indicator"></div>
                                {/* ✅ FIX: Changed to use emp.NAME for the employee's full name */}
                                <h3 className="employee-name">{emp.NAME}</h3>
                                <span className="employee-role">{emp.role || 'Employee'}</span>
                            </div>
                            <div className="card-footer">
                                <span>View Report</span>
                                <FaArrowRight />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </>
    );
};

export default EmployeeSelection;