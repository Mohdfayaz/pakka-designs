// // // // import React, { useState } from "react";
// // // // import { useNavigate } from "react-router-dom";
// // // // import Header from '../components/Header';
// // // // import Sidebar  from '../components/Siderbar';

// // // // export default function BasicDetailsForm() {
// // // //   const navigate = useNavigate();
// // // //   const [step] = useState(1); // current step
// // // //   const [formData, setFormData] = useState({
// // // //     emp_id: "",
// // // //     first_name: "",
// // // //     middle_name: "",
// // // //     last_name: "",
// // // //     display_name: "",
// // // //     gender: "",
// // // //     dob: "",
// // // //     work_email: "",
// // // //     mobile_no: "",
// // // //     work_country: "",
// // // //   });

// // // //   const countryCodes = {
// // // //     "United States": "+1",
// // // //     "India": "+91",
// // // //   };

// // // //   const handleChange = (e) => {
// // // //     const { name, value } = e.target;
// // // //     setFormData((prev) => ({ ...prev, [name]: value }));
// // // //   };

// // // //   const handleSubmit = async (e) => {
// // // //     e.preventDefault();
// // // //     try {
// // // //       const res = await fetch("http://127.0.0.1:5550/api/Add_Employee/save-emp-basic", {
// // // //         method: "POST",
// // // //         headers: { "Content-Type": "application/json" },
// // // //         body: JSON.stringify(formData),
// // // //       });

// // // //       if (res.ok) {
// // // //         alert("Employee saved successfully!");
// // // //         navigate(`/job-details?emp_id=${formData.emp_id}`);
// // // //       } /*else {
// // // //         alert("Error saving employee");
// // // //       }*/
// // // //     } catch (err) {
// // // //       console.error(err);
// // // //       alert("Server error");
// // // //     }
// // // //   };

// // // //   return (
// // // //     <div  className="flex h-screen bg-gray-100">
// // // //       <Sidebar/>
// // // //       <main className="flex-1">
// // // //         <Header/>
// // // //     <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">

// // // //       {/* Stepper */}
// // // //       <div className="flex justify-between mb-6">

// // // //         <div className={`px-4 py-2 rounded-full ${step === 1 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // // //           1 BASIC DETAILS
// // // //         </div>
// // // //         <div className={`px-4 py-2 rounded-full ${step === 2 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // // //           2 JOB DETAILS
// // // //         </div>
// // // //         <div className={`px-4 py-2 rounded-full ${step === 3 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // // //           3 WORK DETAILS
// // // //         </div>
// // // //       </div>

// // // //       {/* Form */}
// // // //       <form onSubmit={handleSubmit}>
// // // //         <h2 className="text-lg font-semibold mb-4">Employee Details</h2>
// // // //         <div className="grid grid-cols-2 gap-4">
// // // //           <div>
// // // //             <label>Employee ID*</label>
// // // //             <input
// // // //               name="emp_id"
// // // //               value={formData.emp_id}
// // // //               onChange={handleChange}
// // // //               required
// // // //               className="w-full border rounded p-2"
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>First Name*</label>
// // // //             <input
// // // //               name="first_name"
// // // //               value={formData.first_name}
// // // //               onChange={handleChange}
// // // //               required
// // // //               className="w-full border rounded p-2"
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Middle Name</label>
// // // //             <input
// // // //               name="middle_name"
// // // //               value={formData.middle_name}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Last Name*</label>
// // // //             <input
// // // //               name="last_name"
// // // //               value={formData.last_name}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Display Name</label>
// // // //             <input
// // // //               name="display_name"
// // // //               value={formData.display_name}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Gender*</label>
// // // //             <select
// // // //               name="gender"
// // // //               value={formData.gender}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             >
// // // //               <option value="">Select Gender</option>
// // // //               <option>Male</option>
// // // //               <option>Female</option>
// // // //               <option>Other</option>
// // // //             </select>
// // // //           </div>
// // // //           <div>
// // // //             <label>Date of Birth*</label>
// // // //             <input
// // // //               type="date"
// // // //               name="dob"
// // // //               value={formData.dob}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Work Email*</label>
// // // //             <input
// // // //               type="email"
// // // //               name="work_email"
// // // //               value={formData.work_email}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Mobile Number*</label>
// // // //             <input
// // // //               name="mobile_no"
// // // //               value={formData.mobile_no}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Work Country*</label>
// // // //             <select
// // // //               name="work_country"
// // // //               value={formData.work_country}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //             >
// // // //               {Object.keys(countryCodes).map((c) => (
// // // //                 <option key={c}>{c}</option>
// // // //               ))}
// // // //             </select>
// // // //           </div>
// // // //         </div>

// // // //         {/* Buttons */}
// // // //         <div className="flex justify-between mt-6">
// // // //           <button
// // // //             type="button"
// // // //             className="px-4 py-2 bg-gray-300 rounded"
// // // //             onClick={() => navigate(-1)}
// // // //           >
// // // //             Cancel
// // // //           </button>
// // // //           <button
// // // //             type="submit"
// // // //             className="px-4 py-2 bg-purple-600 text-white rounded"
// // // //           >
// // // //             Continue
// // // //           </button>
// // // //         </div>
// // // //       </form>
// // // //     </div>
// // // //     </main>
// // // //     </div>

// // // //   );
// // // // }

// // // // import React, { useState } from "react";
// // // // import { useNavigate } from "react-router-dom";
// // // // import Header from '../components/Header';
// // // // import Sidebar  from '../components/Siderbar';

// // // // export default function BasicDetailsForm() {
// // // //   const navigate = useNavigate();
// // // //   const [step] = useState(1); // current step
// // // //   const [formData, setFormData] = useState({
// // // //     emp_id: "",
// // // //     first_name: "",
// // // //     middle_name: "",
// // // //     last_name: "",
// // // //     display_name: "",
// // // //     gender: "",
// // // //     dob: "",
// // // //     work_email: "",
// // // //     mobile_no: "",
// // // //     work_country: "",
// // // //     role: "employee" // NEW: Default role
// // // //   });

// // // //   const countryCodes = {
// // // //     "United States": "+1",
// // // //     "India": "+91",
// // // //   };

// // // //   const handleChange = (e) => {
// // // //     const { name, value } = e.target;
// // // //     setFormData((prev) => ({ ...prev, [name]: value }));
// // // //   };

// // // //   const handleSubmit = async (e) => {
// // // //     e.preventDefault();
// // // //     try {
// // // //       const res = await fetch("http://127.0.0.1:5550/api/Add_Employee/save-emp-basic", {
// // // //         method: "POST",
// // // //         headers: { "Content-Type": "application/json" },
// // // //         body: JSON.stringify(formData),
// // // //       });

// // // //       if (res.ok) {
// // // //         alert("Employee saved successfully!");
// // // //         navigate(`/job-details?emp_id=${formData.emp_id}`);
// // // //       }
// // // //     } catch (err) {
// // // //       console.error(err);
// // // //       alert("Server error");
// // // //     }
// // // //   };

// // // //   return (
// // // //     <div  className="flex h-screen bg-gray-100">
// // // //       <Sidebar/>
// // // //       <main className="flex-1">
// // // //         <Header/>
// // // //     <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">

// // // //       {/* Stepper */}
// // // //       <div className="flex justify-between mb-6">
// // // //         <div className={`px-4 py-2 rounded-full ${step === 1 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // // //           1 BASIC DETAILS
// // // //         </div>
// // // //         <div className={`px-4 py-2 rounded-full ${step === 2 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // // //           2 JOB DETAILS
// // // //         </div>
// // // //         <div className={`px-4 py-2 rounded-full ${step === 3 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // // //           3 WORK DETAILS
// // // //         </div>
// // // //       </div>

// // // //       {/* Form */}
// // // //       <form onSubmit={handleSubmit}>
// // // //         <h2 className="text-lg font-semibold mb-4">Employee Details</h2>
// // // //         <div className="grid grid-cols-2 gap-4">
// // // //           <div>
// // // //             <label>Employee ID*</label>
// // // //             <input
// // // //               name="emp_id"
// // // //               value={formData.emp_id}
// // // //               onChange={handleChange}
// // // //               required
// // // //               className="w-full border rounded p-2"
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>First Name*</label>
// // // //             <input
// // // //               name="first_name"
// // // //               value={formData.first_name}
// // // //               onChange={handleChange}
// // // //               required
// // // //               className="w-full border rounded p-2"
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Middle Name</label>
// // // //             <input
// // // //               name="middle_name"
// // // //               value={formData.middle_name}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Last Name*</label>
// // // //             <input
// // // //               name="last_name"
// // // //               value={formData.last_name}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Display Name</label>
// // // //             <input
// // // //               name="display_name"
// // // //               value={formData.display_name}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Gender*</label>
// // // //             <select
// // // //               name="gender"
// // // //               value={formData.gender}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             >
// // // //               <option value="">Select Gender</option>
// // // //               <option>Male</option>
// // // //               <option>Female</option>
// // // //               <option>Other</option>
// // // //             </select>
// // // //           </div>
// // // //           <div>
// // // //             <label>Date of Birth*</label>
// // // //             <input
// // // //               type="date"
// // // //               name="dob"
// // // //               value={formData.dob}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             />
// // // //           </div>
// // // //           {/* NEW: Role Selection Field */}
// // // //           <div>
// // // //             <label>Role*</label>
// // // //             <select
// // // //               name="role"
// // // //               value={formData.role}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             >
// // // //               <option value="hr">HR</option>
// // // //               <option value="employee">Employee</option>
// // // //             </select>
// // // //           </div>
// // // //           <div>
// // // //             <label>Work Email*</label>
// // // //             <input
// // // //               type="email"
// // // //               name="work_email"
// // // //               value={formData.work_email}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Mobile Number*</label>
// // // //             <input
// // // //               name="mobile_no"
// // // //               value={formData.mobile_no}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             />
// // // //           </div>
// // // //           <div>
// // // //             <label>Work Country*</label>
// // // //             <select
// // // //               name="work_country"
// // // //               value={formData.work_country}
// // // //               onChange={handleChange}
// // // //               className="w-full border rounded p-2"
// // // //               required
// // // //             >
// // // //               <option value="">Select Country</option>
// // // //               {Object.keys(countryCodes).map((c) => (
// // // //                 <option key={c}>{c}</option>
// // // //               ))}
// // // //             </select>
// // // //           </div>
// // // //         </div>

// // // //         {/* Buttons */}
// // // //         <div className="flex justify-between mt-6">
// // // //           <button
// // // //             type="button"
// // // //             className="px-4 py-2 bg-gray-300 rounded"
// // // //             onClick={() => navigate(-1)}
// // // //           >
// // // //             Cancel
// // // //           </button>
// // // //           <button
// // // //             type="submit"
// // // //             className="px-4 py-2 bg-purple-600 text-white rounded"
// // // //           >
// // // //             Continue
// // // //           </button>
// // // //         </div>
// // // //       </form>
// // // //     </div>
// // // //     </main>
// // // //     </div>
// // // //   );
// // // // }

// // // import React, { useState } from "react";
// // // import { useNavigate } from "react-router-dom";
// // // import Header from '../components/Header';
// // // import Sidebar  from '../components/Siderbar';

// // // export default function BasicDetailsForm() {
// // //   const navigate = useNavigate();
// // //   const [step] = useState(1); // current step
// // //   const [formData, setFormData] = useState({
// // //     emp_id: "",
// // //     first_name: "",
// // //     middle_name: "",
// // //     last_name: "",
// // //     display_name: "",
// // //     gender: "",
// // //     dob: "",
// // //     work_email: "",
// // //     mobile_no: "",
// // //     work_country: "",
// // //     role: "employee" // NEW: Default role
// // //   });

// // //   const countryCodes = {
// // //     "United States": "+1",
// // //     "India": "+91",
// // //   };

// // //   const handleChange = (e) => {
// // //     const { name, value } = e.target;
// // //     setFormData((prev) => ({ ...prev, [name]: value }));
// // //   };

// // //   const handleSubmit = async (e) => {
// // //     e.preventDefault();
// // //     try {
// // //       const res = await fetch("http://127.0.0.1:5550/api/Add_Employee/save-emp-basic", {
// // //         method: "POST",
// // //         headers: { "Content-Type": "application/json" },
// // //         body: JSON.stringify(formData),
// // //       });

// // //       if (res.ok) {
// // //         alert("Employee saved successfully!");
// // //         navigate(`/job-details?emp_id=${formData.emp_id}`);
// // //       }
// // //     } catch (err) {
// // //       console.error(err);
// // //       alert("Server error");
// // //     }
// // //   };

// // //   return (
// // //     <div  className="flex h-screen bg-gray-100">
// // //       <Sidebar/>
// // //       <main className="flex-1">
// // //         <Header/>
// // //     <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">

// // //       {/* Stepper */}
// // //       <div className="flex justify-between mb-6">
// // //         <div className={`px-4 py-2 rounded-full ${step === 1 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // //           1 BASIC DETAILS
// // //         </div>
// // //         <div className={`px-4 py-2 rounded-full ${step === 2 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // //           2 JOB DETAILS
// // //         </div>
// // //         <div className={`px-4 py-2 rounded-full ${step === 3 ? "bg-purple-600 text-white" : "bg-gray-200"}`}>
// // //           3 WORK DETAILS
// // //         </div>
// // //       </div>

// // //       {/* Form */}
// // //       <form onSubmit={handleSubmit}>
// // //         <h2 className="text-lg font-semibold mb-4">Employee Details</h2>
// // //         <div className="grid grid-cols-2 gap-4">
// // //           <div>
// // //             <label>Employee ID*</label>
// // //             <input
// // //               name="emp_id"
// // //               value={formData.emp_id}
// // //               onChange={handleChange}
// // //               required
// // //               className="w-full border rounded p-2"
// // //             />
// // //           </div>
// // //           <div>
// // //             <label>First Name*</label>
// // //             <input
// // //               name="first_name"
// // //               value={formData.first_name}
// // //               onChange={handleChange}
// // //               required
// // //               className="w-full border rounded p-2"
// // //             />
// // //           </div>
// // //           <div>
// // //             <label>Middle Name</label>
// // //             <input
// // //               name="middle_name"
// // //               value={formData.middle_name}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //             />
// // //           </div>
// // //           <div>
// // //             <label>Last Name*</label>
// // //             <input
// // //               name="last_name"
// // //               value={formData.last_name}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //               required
// // //             />
// // //           </div>
// // //           <div>
// // //             <label>Display Name</label>
// // //             <input
// // //               name="display_name"
// // //               value={formData.display_name}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //             />
// // //           </div>
// // //           <div>
// // //             <label>Gender*</label>
// // //             <select
// // //               name="gender"
// // //               value={formData.gender}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //               required
// // //             >
// // //               <option value="">Select Gender</option>
// // //               <option>Male</option>
// // //               <option>Female</option>
// // //               <option>Other</option>
// // //             </select>
// // //           </div>
// // //           <div>
// // //             <label>Date of Birth*</label>
// // //             <input
// // //               type="date"
// // //               name="dob"
// // //               value={formData.dob}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //               required
// // //             />
// // //           </div>
// // //           {/* UPDATED: Role Selection Field with reporting_manager */}
// // //           <div>
// // //             <label>Role*</label>
// // //             <select
// // //               name="role"
// // //               value={formData.role}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //               required
// // //             >
// // //               <option value="hr">HR</option>
// // //               <option value="employee">Employee</option>
// // //               <option value="reporting_manager">Reporting Manager</option>
// // //             </select>
// // //           </div>
// // //           <div>
// // //             <label>Work Email*</label>
// // //             <input
// // //               type="email"
// // //               name="work_email"
// // //               value={formData.work_email}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //               required
// // //             />
// // //           </div>
// // //           <div>
// // //             <label>Mobile Number*</label>
// // //             <input
// // //               name="mobile_no"
// // //               value={formData.mobile_no}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //               required
// // //             />
// // //           </div>
// // //           <div>
// // //             <label>Work Country*</label>
// // //             <select
// // //               name="work_country"
// // //               value={formData.work_country}
// // //               onChange={handleChange}
// // //               className="w-full border rounded p-2"
// // //               required
// // //             >
// // //               <option value="">Select Country</option>
// // //               {Object.keys(countryCodes).map((c) => (
// // //                 <option key={c}>{c}</option>
// // //               ))}
// // //             </select>
// // //           </div>
// // //         </div>

// // //         {/* Buttons */}
// // //         <div className="flex justify-between mt-6">
// // //           <button
// // //             type="button"
// // //             className="px-4 py-2 bg-gray-300 rounded"
// // //             onClick={() => navigate(-1)}
// // //           >
// // //             Cancel
// // //           </button>
// // //           <button
// // //             type="submit"
// // //             className="px-4 py-2 bg-purple-600 text-white rounded"
// // //           >
// // //             Continue
// // //           </button>
// // //         </div>
// // //       </form>
// // //     </div>
// // //     </main>
// // //     </div>
// // //   );
// // // }

// // import React, { useState } from "react";
// // import { useNavigate } from "react-router-dom";
// // import Header from "../components/Header";
// // import Sidebar from "../components/Siderbar";

// // export default function BasicDetailsForm() {
// //   const navigate = useNavigate();
// //   const [step] = useState(1); // current step
// //   const [formData, setFormData] = useState({
// //     emp_id: "",
// //     first_name: "",
// //     middle_name: "",
// //     last_name: "",
// //     display_name: "",
// //     gender: "",
// //     dob: "",
// //     work_email: "",
// //     mobile_no: "",
// //     work_country: "",
// //     role: "employee", // default role
// //     isActive: true, // NEW: toggle field
// //   });

// //   const countryCodes = {
// //     "United States": "+1",
// //     India: "+91",
// //   };

// //   const handleChange = (e) => {
// //     const { name, value, type, checked } = e.target;
// //     setFormData((prev) => ({
// //       ...prev,
// //       [name]: type === "checkbox" ? checked : value,
// //     }));
// //   };

// //   // const handleSubmit = async (e) => {
// //   //   e.preventDefault();
// //   //   try {
// //   //     // const res = await fetch("http://127.0.0.1:5550/api/Add_Employee/save-emp-basic", {
// //   //     //   method: "POST",
// //   //     //   headers: { "Content-Type": "application/json" },
// //   //     //   body: JSON.stringify(formData),
// //   //     // });

// //   //     const res = await fetch(
// //   //       "http://127.0.0.1:5550/api/Add_Employee/empdetails",
// //   //       {
// //   //         method: "POST",
// //   //         headers: { "Content-Type": "application/json" },
// //   //         body: JSON.stringify(formData),
// //   //       }
// //   //     );

// //   //     if (res.ok) {
// //   //       alert("Employee saved successfully!");
// //   //       navigate(`/job-details?emp_id=${formData.emp_id}`);
// //   //     }
// //   //   } catch (err) {
// //   //     console.error(err);
// //   //     alert("Server error");
// //   //   }
// //   // };

// //   // const handleSubmit = async (e) => {
// //   //   e.preventDefault();
// //   //   try {
// //   //     const payload = {
// //   //       ...formData,
// //   //       isActive: !!formData.isActive, // ensure boolean
// //   //     };

// //   //     const res = await fetch(
// //   //       "http://127.0.0.1:5550/api/Add_Employee/empdetails",
// //   //       {
// //   //         method: "POST",
// //   //         headers: { "Content-Type": "application/json" },
// //   //         body: JSON.stringify(payload),
// //   //       }
// //   //     );

// //   //     if (res.ok) {
// //   //       alert("Employee saved successfully!");
// //   //       navigate(`/job-details?emp_id=${formData.emp_id}`);
// //   //     }
// //   //   } catch (err) {
// //   //     console.error(err);
// //   //     alert("Server error");
// //   //   }
// //   // };
// //   const handleSubmit = async (e) => {
// //   e.preventDefault();
// //   try {
// //     const payload = {
// //       ...formData,
// //       isActive: !!formData.isActive,
// //     };

// //     const res = await fetch("http://127.0.0.1:5550/api/Add_Employee/empdetails", {
// //       method: "POST",
// //       headers: { "Content-Type": "application/json" },
// //       body: JSON.stringify(payload),
// //     });

// //     const data = await res.json(); // 🔥 read backend response

// //     // ✅ If backend returns duplicate key or any error
// //     if (!res.ok) {
// //       if (data?.error?.code === "ER_DUP_ENTRY") {
// //         alert("❌ Employee ID already exists! Please use a different ID.");
// //       } else {
// //         alert(data?.msg || "Error saving employee details!");
// //       }
// //       return;
// //     }

// //     // ✅ success flow
// //     alert("✅ Employee saved successfully!");
// //     navigate(`/job-details?emp_id=${formData.emp_id}`);
// //   } catch (err) {
// //     console.error(err);
// //     alert("⚠️ Server error. Please try again.");
// //   }
// // };

// //   return (
// //     <div className="flex h-screen bg-gray-100">
// //       <Sidebar />
// //       <main className="flex-1">
// //         <Header />
// //         <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">
// //           {/* Stepper */}
// //           <div className="flex justify-between mb-6">
// //             <div
// //               className={`px-4 py-2 rounded-full ${
// //                 step === 1 ? "bg-purple-600 text-white" : "bg-gray-200"
// //               }`}
// //             >
// //               1 BASIC DETAILS
// //             </div>
// //             <div
// //               className={`px-4 py-2 rounded-full ${
// //                 step === 2 ? "bg-purple-600 text-white" : "bg-gray-200"
// //               }`}
// //             >
// //               2 JOB DETAILS
// //             </div>
// //             <div
// //               className={`px-4 py-2 rounded-full ${
// //                 step === 3 ? "bg-purple-600 text-white" : "bg-gray-200"
// //               }`}
// //             >
// //               3 WORK DETAILS
// //             </div>
// //           </div>

// //           {/* Form */}
// //           <form onSubmit={handleSubmit}>
// //             <h2 className="text-lg font-semibold mb-4">Employee Details</h2>
// //             <div className="grid grid-cols-2 gap-4">
// //               <div>
// //                 <label>Employee ID*</label>
// //                 <input
// //                   name="emp_id"
// //                   value={formData.emp_id}
// //                   onChange={handleChange}
// //                   required
// //                   className="w-full border rounded p-2"
// //                 />
// //               </div>
// //               <div>
// //                 <label>First Name*</label>
// //                 <input
// //                   name="first_name"
// //                   value={formData.first_name}
// //                   onChange={handleChange}
// //                   required
// //                   className="w-full border rounded p-2"
// //                 />
// //               </div>
// //               <div>
// //                 <label>Middle Name</label>
// //                 <input
// //                   name="middle_name"
// //                   value={formData.middle_name}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                 />
// //               </div>
// //               <div>
// //                 <label>Last Name*</label>
// //                 <input
// //                   name="last_name"
// //                   value={formData.last_name}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                   required
// //                 />
// //               </div>
// //               <div>
// //                 <label>Display Name</label>
// //                 <input
// //                   name="display_name"
// //                   value={formData.display_name}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                 />
// //               </div>
// //               <div>
// //                 <label>Gender*</label>
// //                 <select
// //                   name="gender"
// //                   value={formData.gender}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                   required
// //                 >
// //                   <option value="">Select Gender</option>
// //                   <option>Male</option>
// //                   <option>Female</option>
// //                   <option>Other</option>
// //                 </select>
// //               </div>
// //               <div>
// //                 <label>Date of Birth*</label>
// //                 <input
// //                   type="date"
// //                   name="dob"
// //                   value={formData.dob}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                   required
// //                 />
// //               </div>
// //               <div>
// //                 <label>Role*</label>
// //                 <select
// //                   name="role"
// //                   value={formData.role}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                   required
// //                 >
// //                   <option value="hr">HR</option>
// //                   <option value="employee">Employee</option>
// //                   <option value="reporting_manager">Reporting Manager</option>
// //                 </select>
// //               </div>
// //               <div>
// //                 <label>Work Email*</label>
// //                 <input
// //                   type="email"
// //                   name="work_email"
// //                   value={formData.work_email}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                   required
// //                 />
// //               </div>

// //               {/* <div className="col-span-2 flex items-center space-x-2">
// //                 <input
// //                   type="checkbox"
// //                   name="isActive"
// //                   checked={formData.isActive}
// //                   onChange={(e) =>
// //                     setFormData((prev) => ({
// //                       ...prev,
// //                       isActive: e.target.checked,
// //                     }))
// //                   }
// //                   className="w-4 h-4"
// //                 />
// //                 <label>Active (Send invite email & allow login)</label>
// //               </div> */}
// //               <div className="col-span-2 flex items-center space-x-2">
// //                 <label className="relative inline-flex items-center cursor-pointer">
// //                   <input
// //                     type="checkbox"
// //                     name="isActive"
// //                     checked={formData.isActive}
// //                     onChange={(e) =>
// //                       setFormData((prev) => ({
// //                         ...prev,
// //                         isActive: e.target.checked,
// //                       }))
// //                     }
// //                     className="sr-only peer"
// //                   />
// //                   <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-green-500 transition-colors duration-300"></div>
// //                   <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>
// //                 </label>
// //                 <span className="text-gray-700">
// //                   Active (Send invite email & allow login)
// //                 </span>
// //               </div>

// //               <div>
// //                 <label>Mobile Number*</label>
// //                 <input
// //                   name="mobile_no"
// //                   value={formData.mobile_no}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                   required
// //                 />
// //               </div>
// //               <div>
// //                 <label>Work Country*</label>
// //                 <select
// //                   name="work_country"
// //                   value={formData.work_country}
// //                   onChange={handleChange}
// //                   className="w-full border rounded p-2"
// //                   required
// //                 >
// //                   <option value="">Select Country</option>
// //                   {Object.keys(countryCodes).map((c) => (
// //                     <option key={c}>{c}</option>
// //                   ))}
// //                 </select>
// //               </div>
// //             </div>

// //             {/* Buttons */}
// //             <div className="flex justify-between mt-6">
// //               <button
// //                 type="button"
// //                 className="px-4 py-2 bg-gray-300 rounded"
// //                 onClick={() => navigate(-1)}
// //               >
// //                 Cancel
// //               </button>
// //               <button
// //                 type="submit"
// //                 className="px-4 py-2 bg-purple-600 text-white rounded"
// //               >
// //                 Continue
// //               </button>
// //             </div>
// //           </form>
// //         </div>
// //       </main>
// //     </div>
// //   );
// // }

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import Header from "../components/Header";
// import Sidebar from "../components/Siderbar";
// import { employeeAPI } from "../utils/api";

// export default function BasicDetailsForm() {
//   const navigate = useNavigate();
//   const [step] = useState(1);
//   const [formData, setFormData] = useState({
//     emp_id: "",
//     first_name: "",
//     middle_name: "",
//     last_name: "",
//     display_name: "",
//     gender: "",
//     dob: "",
//     work_email: "",
//     mobile_no: "",
//     work_country: "",
//     role: "employee",
//     isActive: true,
//   });

//   // New states for validation
//   const [empIdStatus, setEmpIdStatus] = useState({
//     checking: false,
//     exists: false,
//     checked: false,
//   });

//   const countryCodes = {
//     "United States": "+1",
//     India: "+91",
//   };

//   // Debounce timer
//   useEffect(() => {
//     if (!formData.emp_id || formData.emp_id.trim() === "") {
//       setEmpIdStatus({ checking: false, exists: false, checked: false });
//       return;
//     }

//     setEmpIdStatus({ checking: true, exists: false, checked: false });

//     const timer = setTimeout(async () => {
//       try {
//         const response = await employeeAPI.checkEmployeeId(formData.emp_id);
//         setEmpIdStatus({
//           checking: false,
//           exists: response.data.exists,
//           checked: true,
//         });
//       } catch (error) {
//         console.error("Error checking employee ID:", error);
//         setEmpIdStatus({ checking: false, exists: false, checked: false });
//       }
//     }, 500); // 500ms debounce

//     return () => clearTimeout(timer);
//   }, [formData.emp_id]);

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     // Prevent submission if employee ID exists
//     if (empIdStatus.exists) {
//       alert("❌ Cannot submit: Employee ID already exists!");
//       return;
//     }

//     try {
//       const payload = {
//         ...formData,
//         isActive: !!formData.isActive,
//       };

//       const res = await fetch("http://127.0.0.1:5550/api/Add_Employee/empdetails", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         alert(data?.msg || "Error saving employee details!");
//         return;
//       }

//       alert("✅ Employee saved successfully!");
//       navigate(`/job-details?emp_id=${formData.emp_id}`);
//     } catch (err) {
//       console.error(err);
//       alert("⚠️ Server error. Please try again.");
//     }
//   };

//   // Helper function to get border color based on validation status
//   const getEmpIdBorderClass = () => {
//     if (!formData.emp_id || !empIdStatus.checked) {
//       return "border-gray-300";
//     }
//     return empIdStatus.exists ? "border-red-500" : "border-green-500";
//   };

//   return (
//     <div className="flex h-screen bg-gray-100">
//       <Sidebar />
//       <main className="flex-1">
//         <Header />
//         <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">
//           {/* Stepper */}
//           <div className="flex justify-between mb-6">
//             <div
//               className={`px-4 py-2 rounded-full ${
//                 step === 1 ? "bg-purple-600 text-white" : "bg-gray-200"
//               }`}
//             >
//               1 BASIC DETAILS
//             </div>
//             <div
//               className={`px-4 py-2 rounded-full ${
//                 step === 2 ? "bg-purple-600 text-white" : "bg-gray-200"
//               }`}
//             >
//               2 JOB DETAILS
//             </div>
//             <div
//               className={`px-4 py-2 rounded-full ${
//                 step === 3 ? "bg-purple-600 text-white" : "bg-gray-200"
//               }`}
//             >
//               3 WORK DETAILS
//             </div>
//           </div>

//           {/* Form */}
//           <form onSubmit={handleSubmit}>
//             <h2 className="text-lg font-semibold mb-4">Employee Details</h2>
//             <div className="grid grid-cols-2 gap-4">
//               {/* Employee ID with validation */}
//               <div className="relative">
//                 <label>Employee ID*</label>
//                 <input
//                   name="emp_id"
//                   value={formData.emp_id}
//                   onChange={handleChange}
//                   required
//                   className={`w-full border-2 rounded p-2 ${getEmpIdBorderClass()} focus:outline-none focus:ring-2 ${
//                     empIdStatus.exists
//                       ? "focus:ring-red-500"
//                       : empIdStatus.checked
//                       ? "focus:ring-green-500"
//                       : "focus:ring-purple-500"
//                   }`}
//                 />
//                 {/* Validation indicators */}
//                 <div className="absolute right-3 top-9">
//                   {empIdStatus.checking && (
//                     <span className="text-gray-500 text-sm">⏳</span>
//                   )}
//                   {!empIdStatus.checking && empIdStatus.checked && (
//                     <>
//                       {empIdStatus.exists ? (
//                         <span className="text-red-500 text-xl">❌</span>
//                       ) : (
//                         <span className="text-green-500 text-xl">✅</span>
//                       )}
//                     </>
//                   )}
//                 </div>
//                 {/* Error message */}
//                 {empIdStatus.exists && (
//                   <p className="text-red-500 text-sm mt-1">
//                     This Employee ID already exists. Please use a different ID.
//                   </p>
//                 )}
//                 {!empIdStatus.checking && empIdStatus.checked && !empIdStatus.exists && (
//                   <p className="text-green-500 text-sm mt-1">
//                     Employee ID is available
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <label>First Name*</label>
//                 <input
//                   name="first_name"
//                   value={formData.first_name}
//                   onChange={handleChange}
//                   required
//                   className="w-full border rounded p-2"
//                 />
//               </div>
//               <div>
//                 <label>Middle Name</label>
//                 <input
//                   name="middle_name"
//                   value={formData.middle_name}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                 />
//               </div>
//               <div>
//                 <label>Last Name*</label>
//                 <input
//                   name="last_name"
//                   value={formData.last_name}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                   required
//                 />
//               </div>
//               <div>
//                 <label>Display Name</label>
//                 <input
//                   name="display_name"
//                   value={formData.display_name}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                 />
//               </div>
//               <div>
//                 <label>Gender*</label>
//                 <select
//                   name="gender"
//                   value={formData.gender}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                   required
//                 >
//                   <option value="">Select Gender</option>
//                   <option>Male</option>
//                   <option>Female</option>
//                   <option>Other</option>
//                 </select>
//               </div>
//               <div>
//                 <label>Date of Birth*</label>
//                 <input
//                   type="date"
//                   name="dob"
//                   value={formData.dob}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                   required
//                 />
//               </div>
//               <div>
//                 <label>Role*</label>
//                 <select
//                   name="role"
//                   value={formData.role}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                   required
//                 >
//                   <option value="hr">HR</option>
//                   <option value="employee">Employee</option>
//                   <option value="reporting_manager">Reporting Manager</option>
//                 </select>
//               </div>
//               <div>
//                 <label>Work Email*</label>
//                 <input
//                   type="email"
//                   name="work_email"
//                   value={formData.work_email}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                   required
//                 />
//               </div>

//               <div className="col-span-2 flex items-center space-x-2">
//                 <label className="relative inline-flex items-center cursor-pointer">
//                   <input
//                     type="checkbox"
//                     name="isActive"
//                     checked={formData.isActive}
//                     onChange={(e) =>
//                       setFormData((prev) => ({
//                         ...prev,
//                         isActive: e.target.checked,
//                       }))
//                     }
//                     className="sr-only peer"
//                   />
//                   <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-green-500 transition-colors duration-300"></div>
//                   <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>
//                 </label>
//                 <span className="text-gray-700">
//                   Active (Send invite email & allow login)
//                 </span>
//               </div>

//               <div>
//                 <label>Mobile Number*</label>
//                 <input
//                   name="mobile_no"
//                   value={formData.mobile_no}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                   required
//                 />
//               </div>
//               <div>
//                 <label>Work Country*</label>
//                 <select
//                   name="work_country"
//                   value={formData.work_country}
//                   onChange={handleChange}
//                   className="w-full border rounded p-2"
//                   required
//                 >
//                   <option value="">Select Country</option>
//                   {Object.keys(countryCodes).map((c) => (
//                     <option key={c}>{c}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Buttons */}
//             <div className="flex justify-between mt-6">
//               <button
//                 type="button"
//                 className="px-4 py-2 bg-gray-300 rounded"
//                 onClick={() => navigate(-1)}
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={empIdStatus.exists || empIdStatus.checking}
//                 className={`px-4 py-2 rounded text-white ${
//                   empIdStatus.exists || empIdStatus.checking
//                     ? "bg-gray-400 cursor-not-allowed"
//                     : "bg-purple-600 hover:bg-purple-700"
//                 }`}
//               >
//                 Continue
//               </button>
//             </div>
//           </form>
//         </div>
//       </main>
//     </div>
//   );
// }

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Siderbar";
import { employeeAPI } from "../utils/api";
import { formDataStorage } from "../utils/formDataStorage";

export default function BasicDetailsForm() {
  const navigate = useNavigate();
  const [step] = useState(1);

  // Load saved data on component mount
  const savedData = formDataStorage.getStepData("basic_details");

  const [formData, setFormData] = useState(
    savedData || {
      emp_id: "",
      first_name: "",
      middle_name: "",
      last_name: "",
      display_name: "",
      gender: "",
      dob: "",
      work_email: "",
      mobile_no: "",
      work_country: "",
      role: "employee",
      isActive: true,
    }
  );

  const [locations, setLocations] = useState([]);

  // Fetch locations on mount
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await employeeAPI.getAllLocations();
        if (response.data.msg_type === "success") {
          setLocations(response.data.data);
          console.log("✅ Locations loaded:", response.data.data);
        }
      } catch (error) {
        console.error("Error fetching locations:", error);
        alert("Failed to load locations. Please refresh.");
      }
    };

    fetchLocations();
  }, []);

  const [empIdStatus, setEmpIdStatus] = useState({
    checking: false,
    exists: false,
    checked: false,
  });

  // const countryCodes = {
  //   "United States": "+1",
  //   India: "+91",
  // };

  // Save form data whenever it changes
  useEffect(() => {
    if (formData.emp_id || formData.first_name || formData.last_name) {
      formDataStorage.saveStepData("basic_details", formData);
    }
  }, [formData]);

  // Debounce timer for employee ID check
  useEffect(() => {
    if (!formData.emp_id || formData.emp_id.trim() === "") {
      setEmpIdStatus({ checking: false, exists: false, checked: false });
      return;
    }

    setEmpIdStatus({ checking: true, exists: false, checked: false });

    const timer = setTimeout(async () => {
      try {
        const response = await employeeAPI.checkEmployeeId(formData.emp_id);
        setEmpIdStatus({
          checking: false,
          exists: response.data.exists,
          checked: true,
        });
      } catch (error) {
        console.error("Error checking employee ID:", error);
        setEmpIdStatus({ checking: false, exists: false, checked: false });
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [formData.emp_id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   if (empIdStatus.exists) {
  //     alert("❌ Cannot submit: Employee ID already exists!");
  //     return;
  //   }

  //   try {
  //     const payload = {
  //       ...formData,
  //       isActive: !!formData.isActive,
  //     };

  //     const res = await fetch("http://127.0.0.1:5550/api/Add_Employee/empdetails", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify(payload),
  //     });

  //     const data = await res.json();

  //     if (!res.ok) {
  //       alert(data?.msg || "Error saving employee details!");
  //       return;
  //     }

  //     alert("✅ Employee saved successfully!");
  //     // Data is already saved in sessionStorage, navigate to next form
  //     navigate(`/job-details?emp_id=${formData.emp_id}`);
  //   } catch (err) {
  //     console.error(err);
  //     alert("⚠️ Server error. Please try again.");
  //   }
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (empIdStatus.exists) {
      alert("❌ Cannot submit: Employee ID already exists!");
      return;
    }

    // ✅ NEW: Just save to sessionStorage and navigate - NO database save
    try {
      const payload = {
        ...formData,
        isActive: !!formData.isActive,
      };

      // Save to sessionStorage
      formDataStorage.saveStepData("basic_details", payload);
      formDataStorage.saveEmployeeId(formData.emp_id);

      console.log("✅ Basic details saved to sessionStorage");
      alert("✅ Basic details saved! Please continue to Job Details.");

      // Navigate to next form
      navigate(`/job-details?emp_id=${formData.emp_id}`);
    } catch (err) {
      console.error(err);
      alert("⚠️ Error saving details. Please try again.");
    }
  };

  const getEmpIdBorderClass = () => {
    if (!formData.emp_id || !empIdStatus.checked) {
      return "border-gray-300";
    }
    return empIdStatus.exists ? "border-red-500" : "border-green-500";
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1">
        <Header />
        <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow-md">
          {/* Stepper */}
          <div className="flex justify-between mb-6">
            <div className="px-4 py-2 rounded-full bg-purple-600 text-white">
              1 BASIC DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-gray-200">
              2 JOB DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-gray-200">
              3 WORK DETAILS
            </div>
            <div className="px-4 py-2 rounded-full bg-gray-200">
              4 BANK DETAILS - (OPTIONAL)
            </div>
          </div>

          {/* Show indicator if data was loaded from storage */}
          {savedData && (
            <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
              ℹ️ Previously entered data has been restored
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <h2 className="text-lg font-semibold mb-4">Employee Details</h2>
            <div className="grid grid-cols-2 gap-4">
              {/* Employee ID with validation */}
              <div className="relative">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="flex-shrink-0">Employee ID*</label>
                  {/* Validation message above textbox */}
                  <div className="flex-1 text-right">
                    {empIdStatus.exists && (
                      <p className="text-red-500 text-xs font-medium whitespace-nowrap">
                        ID already exists
                      </p>
                    )}
                    {!empIdStatus.checking &&
                      empIdStatus.checked &&
                      !empIdStatus.exists && (
                        <p className="text-green-500 text-xs font-medium whitespace-nowrap">
                          ID is available
                        </p>
                      )}
                  </div>
                </div>
                <input
                  name="emp_id"
                  value={formData.emp_id}
                  onChange={handleChange}
                  required
                  className={`w-full border-2 rounded p-2 ${getEmpIdBorderClass()} focus:outline-none focus:ring-2 ${
                    empIdStatus.exists
                      ? "focus:ring-red-500"
                      : empIdStatus.checked
                      ? "focus:ring-green-500"
                      : "focus:ring-purple-500"
                  }`}
                />
                <div className="absolute right-3 top-9">
                  {empIdStatus.checking && (
                    <span className="text-gray-500 text-sm">⏳</span>
                  )}
                  {!empIdStatus.checking && empIdStatus.checked && (
                    <>
                      {empIdStatus.exists ? (
                        <span className="text-red-500 text-xl">❌</span>
                      ) : (
                        <span className="text-green-500 text-xl">✅</span>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div>
                <label>First Name*</label>
                <input
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  className="w-full border rounded p-2"
                />
              </div>
              <div>
                <label>Middle Name</label>
                <input
                  name="middle_name"
                  value={formData.middle_name}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                />
              </div>
              <div>
                <label>Last Name*</label>
                <input
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  required
                />
              </div>
              <div>
                <label>Display Name</label>
                <input
                  name="display_name"
                  value={formData.display_name}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                />
              </div>
              <div>
                <label>Gender*</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  required
                >
                  <option value="">Select Gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label>Date of Birth*</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  required
                />
              </div>
              <div>
                <label>Role*</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  required
                >
                  <option value="hr">HR</option>
                  <option value="employee">Employee</option>
                  <option value="reporting_manager">Reporting Manager</option>
                </select>
              </div>
              <div>
                <label>Work Email*</label>
                <input
                  type="email"
                  name="work_email"
                  value={formData.work_email}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  required
                />
              </div>

              <div className="col-span-2 flex items-center space-x-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isActive: e.target.checked,
                      }))
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-green-500 transition-colors duration-300"></div>
                  <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></div>
                </label>
                <span className="text-gray-700">
                  Active (Send invite email & allow login)
                </span>
              </div>

              <div>
                <label>Mobile Number*</label>
                <input
                  name="mobile_no"
                  value={formData.mobile_no}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  required
                />
              </div>
              {/* <div>
                <label>Work Country*</label>
                <select
                  name="work_country"
                  value={formData.work_country}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  required
                >
                  <option value="">Select Country</option>
                  {Object.keys(countryCodes).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div> */}

              <div>
                <label>Work Country*</label>
                <select
                  name="work_country"
                  value={formData.work_country}
                  onChange={handleChange}
                  className="w-full border rounded p-2"
                  required
                >
                  <option value="">Select Country</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                className="px-4 py-2 bg-gray-300 rounded"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={empIdStatus.exists || empIdStatus.checking}
                className={`px-4 py-2 rounded text-white ${
                  empIdStatus.exists || empIdStatus.checking
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                Continue
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
