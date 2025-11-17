// // File: src/Pages/PAKKA_Pages/PakkaFrontend.jsx
// import React, { useState, useEffect } from "react";
// import { Link } from "react-router-dom"; // why: tab that navigates to /approvals
// import Clients from "./Clients";
// import Projects from "./Projects";
// import Team from "./Department";
// import Allocation from "./Allocation";
// import PlacementManagement from "./PlacementManagement";
// //import PoliciesPage from "./policysettings";
// import Header from "../../components/Header";
// import Siderbar from "../../components/Siderbar";
// import TaskSettings from "./TaskSettings";

// const countryOptions = ["India", "USA", "Philippines"];
// const currencyOptions = ["INR", "USD", "PHP"];

// const statusColors = {
//   "In Progress": "bg-blue-100 text-blue-800",
//   "Initial Design": "bg-yellow-100 text-yellow-800",
//   "Client Approval": "bg-purple-100 text-purple-800",
//   "Development Ongoing": "bg-green-100 text-green-800",
//   "Final Review Pending": "bg-pink-100 text-pink-800",
//   Cancelled: "bg-red-100 text-red-800",
// };

// export default function PakkaFrontend() {
//   const [tab, setTab] = useState("PROJECTS");
//   const [projects, setProjects] = useState([]);

//   useEffect(() => {
//     fetchProjects();
//   }, []);

//   const fetchProjects = async () => {
//     try {
//       const res = await fetch("http://localhost:5550/api/projects");
//       const data = await res.json();
//       setProjects(data || []);
//     } catch (err) {
//       console.error("Failed to fetch projects for App:", err);
//       setProjects([]);
//     }
//   };

//   return (
//     <div className="min-h-screen flex flex-col bg-gray-50">
//       <Header />

//       <div className="flex flex-1">
//         <Siderbar />

//         <main className="flex-1 p-6 overflow-auto">
//           {/* Tabs */}
//           <div className="flex space-x-8 mb-6 border-b">
//             <button
//               onClick={() => setTab("CLIENTS")}
//               className={`pb-2 font-medium ${tab === "CLIENTS"
//                   ? "border-b-2 border-indigo-600 text-indigo-600"
//                   : "text-gray-600"
//                 }`}
//               type="button"
//             >
//               CLIENTS
//             </button>

//             <button
//               onClick={() => setTab("PROJECTS")}
//               className={`pb-2 font-medium ${tab === "PROJECTS"
//                   ? "border-b-2 border-indigo-600 text-indigo-600"
//                   : "text-gray-600"
//                 }`}
//               type="button"
//             >
//               PROJECTS
//             </button>

//             <button
//               onClick={() => setTab("TEAM")}
//               className={`pb-2 font-medium ${tab === "TEAM"
//                   ? "border-b-2 border-indigo-600 text-indigo-600"
//                   : "text-gray-600"
//                 }`}
//               type="button"
//             >
//               DEPARTMENT
//             </button>

//             <button
//               onClick={() => setTab("ALLOCATION")}
//               className={`pb-2 font-medium ${tab === "ALLOCATION"
//                   ? "border-b-2 border-indigo-600 text-indigo-600"
//                   : "text-gray-600"
//                 }`}
//               type="button"
//             >
//               ALLOCATION
//             </button>

//             <button
//               onClick={() => setTab("PLACEMENTS")}
//               className={`pb-2 font-medium ${tab === "PLACEMENTS"
//                   ? "border-b-2 border-indigo-600 text-indigo-600"
//                   : "text-gray-600"
//                 }`}
//               type="button"
//             >
//               PLACEMENTS
//             </button>


//              {/* ✅ NEW TASK SETTINGS TAB */}
//             <button
//               onClick={() => setTab("TASKSETTINGS")}
//               className={`pb-2 font-medium ${
//                 tab === "TASKSETTINGS"
//                   ? "border-b-2 border-indigo-600 text-indigo-600"
//                   : "text-gray-600"
//               }`}
//             >
//               TASK SETTINGS
//             </button>

            

//             {/* ✅ NEW: APPROVALS tab → navigates to /approvals */}
//             <Link
//               to="/approvals"
//               className="pb-2 font-medium text-gray-600 hover:text-indigo-600"
//             >
//               APPROVALS
//             </Link>
//           </div>

//           {/* Tab content */}
//           {tab === "CLIENTS" && (
//             <Clients
//               countryOptions={countryOptions}
//               currencyOptions={currencyOptions}
//               projects={projects}
//             />
//           )}

//           {tab === "PROJECTS" && <Projects statusColors={statusColors} />}

//           {tab === "TEAM" && <Team projects={projects} />}

//           {tab === "ALLOCATION" && <Allocation />}

//           {tab === "PLACEMENTS" && <PlacementManagement />}

//           {tab === "POLICIES" && <PoliciesPage />}

//           {tab === "TASKSETTINGS" && <TaskSettings />}
//         </main>
//       </div>
//     </div>
//   );
// }





// src/Pages/PAKKA_Pages/PakkaFrontend.jsx
import React, { useState, useEffect } from "react";
import Clients from "./Clients";
import Projects from "./Projects";
import Team from "./Department";
import Allocation from "./Allocation";
import PlacementManagement from "./PlacementManagement";
//import PoliciesPage from "./policysettings";
import BillingClassification from "./BillingClassification"; // ✅ ADD THIS IMPORT
import Header from "../../components/Header";
import Siderbar from "../../components/Siderbar";

const countryOptions = ["India", "USA", "Philippines"];
const currencyOptions = ["INR", "USD", "PHP"];

const statusColors = {
  "In Progress": "bg-blue-100 text-blue-800",
  "Initial Design": "bg-yellow-100 text-yellow-800",
  "Client Approval": "bg-purple-100 text-purple-800",
  "Development Ongoing": "bg-green-100 text-green-800",
  "Final Review Pending": "bg-pink-100 text-pink-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function PakkaFrontend() {
  const [tab, setTab] = useState("PROJECTS");
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch("http://localhost:5550/api/projects");
      const data = await res.json();
      setProjects(data || []);
    } catch (err) {
      console.error("Failed to fetch projects for App:", err);
      setProjects([]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <div className="flex flex-1">
        <Siderbar />

        <main className="flex-1 p-6 overflow-auto">
          {/* Tabs */}
          <div className="flex space-x-8 mb-6 border-b overflow-x-auto">
            <button
              onClick={() => setTab("CLIENTS")}
              className={`pb-2 font-medium ${
                tab === "CLIENTS"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-600"
              }`}
            >
              CLIENTS
            </button>
            <button
              onClick={() => setTab("PROJECTS")}
              className={`pb-2 font-medium ${
                tab === "PROJECTS"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-600"
              }`}
            >
              PROJECTS
            </button>
            <button
              onClick={() => setTab("TEAM")}
              className={`pb-2 font-medium ${
                tab === "TEAM"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-600"
              }`}
            >
              DEPARTMENT
            </button>
            <button
              onClick={() => setTab("ALLOCATION")}
              className={`pb-2 font-medium ${
                tab === "ALLOCATION"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-600"
              }`}
            >
              ALLOCATION
            </button>
            <button
              onClick={() => setTab("PLACEMENTS")}
              className={`pb-2 font-medium ${
                tab === "PLACEMENTS"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-600"
              }`}
            >
              PLACEMENTS
            </button>
            
            {/* ✅ NEW BILLING CLASSIFICATION TAB */}
            <button
              onClick={() => setTab("BILLING")}
              className={`pb-2 font-medium ${
                tab === "BILLING"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-gray-600"
              }`}
            >
              BILLING CLASSIFICATION
            </button>
          </div>

          {/* Tab content */}
          {tab === "CLIENTS" && (
            <Clients
              countryOptions={countryOptions}
              currencyOptions={currencyOptions}
              projects={projects}
            />
          )}

          {tab === "PROJECTS" && <Projects statusColors={statusColors} />}

          {tab === "TEAM" && <Team projects={projects} />}

          {tab === "ALLOCATION" && <Allocation />}

          {tab === "PLACEMENTS" && <PlacementManagement />}

          

          {/* ✅ NEW BILLING CLASSIFICATION TAB CONTENT */}
          {tab === "BILLING" && <BillingClassification />}
        </main>
      </div>
    </div>
  );
}
