// // // // import React, { useState, useEffect } from "react";
// // // // import { Link, useNavigate } from "react-router-dom";
// // // // import { authAPI } from "../utils/api";
// // // // import { useAuth } from "../context/AuthContext";

// // // // const Register = () => {
// // // //   const [formData, setFormData] = useState({
// // // //     name: "",
// // // //     email: "",
// // // //     password: "",
// // // //     confirm_password: "",
// // // //   });
// // // //   const [message, setMessage] = useState({ msg: "", msg_type: "" });
// // // //   const [loading, setLoading] = useState(false);
// // // //   const [systemStatus, setSystemStatus] = useState({ has_users: true, first_registration_will_be_admin: false });
// // // //   const navigate = useNavigate();
// // // //   const { user, isAdmin } = useAuth();

// // // //   useEffect(() => {
// // // //     checkSystemStatus();
// // // //     checkAccessPermissions();
// // // //   }, [user]);

// // // //   const checkSystemStatus = async () => {
// // // //     try {
// // // //       const response = await authAPI.getSystemStatus();
// // // //       setSystemStatus(response.data);
// // // //     } catch (error) {
// // // //       console.error("Error checking system status:", error);
// // // //     }
// // // //   };

// // // //   const checkAccessPermissions = () => {
// // // //     // If users exist and current user is not admin, deny access
// // // //     if (systemStatus.has_users && user && !isAdmin()) {
// // // //       setMessage({
// // // //         msg: "Only administrators can register new users.",
// // // //         msg_type: "error"
// // // //       });
// // // //     }
// // // //     // If users exist and no current user, deny access
// // // //     else if (systemStatus.has_users && !user) {
// // // //       setMessage({
// // // //         msg: "Registration is restricted. Only administrators can register new users.",
// // // //         msg_type: "error"
// // // //       });
// // // //     }
// // // //   };

// // // //   const handleChange = (e) => {
// // // //     setFormData({
// // // //       ...formData,
// // // //       [e.target.name]: e.target.value,
// // // //     });
// // // //   };

// // // //   const handleSubmit = async (e) => {
// // // //     e.preventDefault();
// // // //     setLoading(true);
// // // //     setMessage({ msg: "", msg_type: "" });

// // // //     try {
// // // //       const response = await authAPI.register(formData);

// // // //       if (response.data.msg_type === "success") {
// // // //         setMessage({ msg: response.data.msg, msg_type: "good" });
// // // //         setTimeout(() => {
// // // //           if (systemStatus.first_registration_will_be_admin) {
// // // //             navigate("/"); // First user goes to login
// // // //           } else {
// // // //             // Admin registering HR - redirect to appropriate page
// // // //             navigate("/home");
// // // //           }
// // // //         }, 2000);
// // // //       }
// // // //     } catch (error) {
// // // //       const errorMsg = error.response?.data?.msg || "Registration failed";
// // // //       const errorType = error.response?.data?.msg_type || "error";
// // // //       setMessage({ msg: errorMsg, msg_type: errorType });
// // // //     } finally {
// // // //       setLoading(false);
// // // //     }
// // // //   };

// // // //   // If system has users and user is not admin, show access denied
// // // //   if (systemStatus.has_users && (!user || !isAdmin())) {
// // // //     return (
// // // //       <div className="min-h-screen flex items-center justify-center bg-[#C0C9EE]">
// // // //         <div className="bg-white w-[420px] rounded-xl shadow-lg p-6 text-center">
// // // //           <h2 className="text-3xl font-semibold text-red-600 mb-4">Access Denied</h2>
// // // //           <p className="text-gray-700 mb-6">
// // // //             Only administrators can register new users in this system.
// // // //           </p>
// // // //           <Link
// // // //             to="/"
// // // //             className="bg-[#C0C9EE] text-white px-6 py-2 rounded-md hover:bg-[#04AA6D] transition-colors"
// // // //           >
// // // //             Back to Login
// // // //           </Link>
// // // //         </div>
// // // //       </div>
// // // //     );
// // // //   }

// // // //   const getRegistrationTitle = () => {
// // // //     if (systemStatus.first_registration_will_be_admin) {
// // // //       return "Admin Registration";
// // // //     }
// // // //     return "HR Registration";
// // // //   };

// // // //   const getRegistrationMessage = () => {
// // // //     if (systemStatus.first_registration_will_be_admin) {
// // // //       return "First user will become system administrator";
// // // //     }
// // // //     return "Register a new HR user";
// // // //   };

// // // //   return (
// // // //     <div className="min-h-screen flex items-center justify-center bg-[#C0C9EE]">
// // // //       <div className="bg-white w-[420px] rounded-xl shadow-lg p-6">
// // // //         <h2 className="text-3xl font-semibold text-center mb-2">{getRegistrationTitle()}</h2>
// // // //         <p className="text-center text-gray-600 mb-4">{getRegistrationMessage()}</p>

// // // //         {message.msg && (
// // // //           <p
// // // //             className={`text-center font-semibold p-3 mb-4 rounded-md ${
// // // //               message.msg_type === "good"
// // // //                 ? "text-green-600 bg-green-100 border border-green-400"
// // // //                 : "text-red-600 bg-red-100 border border-red-400"
// // // //             }`}
// // // //           >
// // // //             {message.msg}
// // // //           </p>
// // // //         )}

// // // //         <form
// // // //           onSubmit={handleSubmit}
// // // //           className="border-2 border-black rounded-lg p-5 space-y-6"
// // // //         >
// // // //           <div>
// // // //             <label
// // // //               htmlFor="name"
// // // //               className="block text-lg font-medium text-gray-800"
// // // //             >
// // // //               Full Name:
// // // //             </label>
// // // //             <input
// // // //               type="text"
// // // //               id="name"
// // // //               name="name"
// // // //               value={formData.name}
// // // //               onChange={handleChange}
// // // //               required
// // // //               className="w-full mt-2 p-2 border border-black rounded-md text-gray-800 focus:ring-2 focus:ring-[#04AA6D] outline-none"
// // // //             />
// // // //           </div>

// // // //           <div>
// // // //             <label
// // // //               htmlFor="email"
// // // //               className="block text-lg font-medium text-gray-800"
// // // //             >
// // // //               Email:
// // // //             </label>
// // // //             <input
// // // //               type="email"
// // // //               id="email"
// // // //               name="email"
// // // //               value={formData.email}
// // // //               onChange={handleChange}
// // // //               required
// // // //               className="w-full mt-2 p-2 border border-black rounded-md text-gray-800 focus:ring-2 focus:ring-[#04AA6D] outline-none"
// // // //             />
// // // //           </div>

// // // //           <div>
// // // //             <label
// // // //               htmlFor="password"
// // // //               className="block text-lg font-medium text-gray-800"
// // // //             >
// // // //               Password:
// // // //             </label>
// // // //             <input
// // // //               type="password"
// // // //               id="password"
// // // //               name="password"
// // // //               value={formData.password}
// // // //               onChange={handleChange}
// // // //               required
// // // //               className="w-full mt-2 p-2 border border-black rounded-md text-gray-800 focus:ring-2 focus:ring-[#04AA6D] outline-none"
// // // //             />
// // // //           </div>

// // // //           <div>
// // // //             <label
// // // //               htmlFor="confirm_password"
// // // //               className="block text-lg font-medium text-gray-800"
// // // //             >
// // // //               Confirm Password:
// // // //             </label>
// // // //             <input
// // // //               type="password"
// // // //               id="confirm_password"
// // // //               name="confirm_password"
// // // //               value={formData.confirm_password}
// // // //               onChange={handleChange}
// // // //               required
// // // //               className="w-full mt-2 p-2 border border-black rounded-md text-gray-800 focus:ring-2 focus:ring-[#04AA6D] outline-none"
// // // //             />
// // // //           </div>

// // // //           <div>
// // // //             <button
// // // //               type="submit"
// // // //               disabled={loading}
// // // //               className={`w-full py-3 rounded-md text-lg font-semibold transition-all ${
// // // //                 loading
// // // //                   ? "bg-gray-400 cursor-not-allowed"
// // // //                   : "bg-[#C0C9EE] text-white hover:bg-[#04AA6D] transform hover:scale-105"
// // // //               }`}
// // // //             >
// // // //               {loading ? "Registering..." : `Register ${systemStatus.first_registration_will_be_admin ? 'Admin' : 'HR'}`}
// // // //             </button>
// // // //           </div>

// // // //           <div className="text-center">
// // // //             Already a member?{" "}
// // // //             <Link
// // // //               to="/"
// // // //               className="text-[#04AA6D] font-semibold hover:underline"
// // // //             >
// // // //               Login now
// // // //             </Link>
// // // //           </div>
// // // //         </form>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // };

// // // // export default Register;


// // //FAYAZ CODE STARTS HERE

// // // import React, { useState, useEffect } from "react";
// // // import { Link, useNavigate } from "react-router-dom";
// // // import { authAPI } from "../utils/api";
// // // import { useAuth } from "../context/AuthContext";


// // // // Import your image from assets
// // // import registerImg from "../assets/register.png";

// // // const Register = () => {
// // //   const [formData, setFormData] = useState({
// // //     name: "",
// // //     email: "",
// // //     password: "",
// // //     confirm_password: "",
// // //   });
// // //   const [message, setMessage] = useState({ msg: "", msg_type: "" });
// // //   const [loading, setLoading] = useState(false);
// // //   const [systemStatus, setSystemStatus] = useState({ has_users: true, first_registration_will_be_admin: false });
// // //   const navigate = useNavigate();
// // //   const { user, isAdmin } = useAuth();

// // //   useEffect(() => {
// // //     checkSystemStatus();
// // //     checkAccessPermissions();
// // //   }, [user]);

// // //   const checkSystemStatus = async () => {
// // //     try {
// // //       const response = await authAPI.getSystemStatus();
// // //       setSystemStatus(response.data);
// // //     } catch (error) {
// // //       console.error("Error checking system status:", error);
// // //     }
// // //   };

// // //   const checkAccessPermissions = () => {
// // //     if (systemStatus.has_users && user && !isAdmin()) {
// // //       setMessage({ msg: "Only administrators can register new users.", msg_type: "error" });
// // //     } else if (systemStatus.has_users && !user) {
// // //       setMessage({ msg: "Registration is restricted. Only administrators can register new users.", msg_type: "error" });
// // //     }
// // //   };

// // //   const handleChange = (e) => {
// // //     setFormData({ ...formData, [e.target.name]: e.target.value });
// // //   };

// // //   const handleSubmit = async (e) => {
// // //     e.preventDefault();
// // //     setLoading(true);
// // //     setMessage({ msg: "", msg_type: "" });

// // //     try {
// // //       const response = await authAPI.register(formData);
// // //       if (response.data.msg_type === "success") {
// // //         setMessage({ msg: response.data.msg, msg_type: "good" });
// // //         setTimeout(() => {
// // //           if (systemStatus.first_registration_will_be_admin) {
// // //             navigate("/");
// // //           } else {
// // //             navigate("/home");
// // //           }
// // //         }, 2000);
// // //       }
// // //     } catch (error) {
// // //       const errorMsg = error.response?.data?.msg || "Registration failed";
// // //       const errorType = error.response?.data?.msg_type || "error";
// // //       setMessage({ msg: errorMsg, msg_type: errorType });
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   if (systemStatus.has_users && (!user || !isAdmin())) {
// // //     return (
// // //       <div className="min-h-screen flex items-center justify-center bg-[#C0C9EE]">
// // //         <div className="bg-white w-[420px] rounded-xl shadow-lg p-6 text-center">
// // //           <h2 className="text-3xl font-semibold text-red-600 mb-4">Access Denied</h2>
// // //           <p className="text-gray-700 mb-6">
// // //             Only administrators can register new users in this system.
// // //           </p>
// // //           <Link to="/" className="bg-[#C0C9EE] text-white px-6 py-2 rounded-md hover:bg-[#04AA6D] transition-colors">
// // //             Back to Login
// // //           </Link>
// // //         </div>
// // //       </div>
// // //     );
// // //   }

// // //   return (
// // //     <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC]">
// // //       <div className="bg-white rounded-2xl shadow-xl flex overflow-hidden max-w-4xl w-full">
        
// // //         {/* Left side - Illustration */}
// // //         <div className="hidden md:flex flex-1 items-center justify-center bg-[#EEF1FB]">
// // //           <img
// // //             src={registerImg} // put your illustration file here
// // //             alt="Signup Illustration"
// // //             className="w-3/4"
// // //           />
// // //         </div>

// // //         {/* Right side - Form */}
// // //         <div className="flex-1 p-10">
// // //           <h2 className="text-3xl font-bold text-gray-800 text-center mb-6">Sign up</h2>

// // //           {message.msg && (
// // //             <p
// // //               className={`text-center font-semibold p-3 mb-4 rounded-md ${
// // //                 message.msg_type === "good"
// // //                   ? "text-green-600 bg-green-100 border border-green-400"
// // //                   : "text-red-600 bg-red-100 border border-red-400"
// // //               }`}
// // //             >
// // //               {message.msg}
// // //             </p>
// // //           )}

// // //           <form onSubmit={handleSubmit} className="space-y-5">
// // //             <input
// // //               type="text"
// // //               name="name"
// // //               placeholder="Name"
// // //               value={formData.name}
// // //               onChange={handleChange}
// // //               required
// // //               className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
// // //             />

// // //             <input
// // //               type="email"
// // //               name="email"
// // //               placeholder="Email"
// // //               value={formData.email}
// // //               onChange={handleChange}
// // //               required
// // //               className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
// // //             />

// // //             <input
// // //               type="password"
// // //               name="password"
// // //               placeholder="Password"
// // //               value={formData.password}
// // //               onChange={handleChange}
// // //               required
// // //               className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
// // //             />

// // //             <input
// // //               type="password"
// // //               name="confirm_password"
// // //               placeholder="Confirm Password"
// // //               value={formData.confirm_password}
// // //               onChange={handleChange}
// // //               required
// // //               className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
// // //             />

// // //             <button
// // //               type="submit"
// // //               disabled={loading}
// // //               className={`w-full py-3 rounded-lg font-semibold transition ${
// // //                 loading
// // //                   ? "bg-gray-400 cursor-not-allowed"
// // //                   : "bg-indigo-500 text-white hover:bg-indigo-600"
// // //               }`}
// // //             >
// // //               {loading ? "Registering..." : "Sign up →"}
// // //             </button>
// // //           </form>

// // //           <p className="mt-6 text-center text-gray-600">
// // //             Already have an account?{" "}
// // //             <Link to="/" className="text-indigo-600 font-semibold hover:underline">
// // //               Sign in
// // //             </Link>
// // //           </p>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // export default Register;


// // // ANITHA CODE STARTS HERE

// // import React, { useState, useEffect } from "react";
// // import { Link, useNavigate } from "react-router-dom";
// // import { authAPI } from "../utils/api";
// // import { useAuth } from "../context/AuthContext";

// // // Import your image from assets
// // import registerImg from "../assets/register.png";

// // const Register = () => {
// //   const [formData, setFormData] = useState({
// //     name: "",
// //     email: "",
// //     password: "",
// //     confirm_password: "",
// //   });
// //   const [message, setMessage] = useState({ msg: "", msg_type: "" });
// //   const [loading, setLoading] = useState(false);
// //   const [systemStatus, setSystemStatus] = useState({
// //     has_users: true,
// //     first_registration_will_be_admin: false,
// //   });
// //   const navigate = useNavigate();
// //   const { user, isAdmin } = useAuth();

// //   useEffect(() => {
// //     checkSystemStatus();
// //     checkAccessPermissions();
// //   }, [user]);

// //   const checkSystemStatus = async () => {
// //     try {
// //       const response = await authAPI.getSystemStatus();
// //       setSystemStatus(response.data);
// //     } catch (error) {
// //       console.error("Error checking system status:", error);
// //     }
// //   };

// //   const checkAccessPermissions = () => {
// //     if (systemStatus.has_users && user && !isAdmin()) {
// //       setMessage({
// //         msg: "Only administrators can register new users.",
// //         msg_type: "error",
// //       });
// //     } else if (systemStatus.has_users && !user) {
// //       setMessage({
// //         msg: "Registration is restricted. Only administrators can register new users.",
// //         msg_type: "error",
// //       });
// //     }
// //   };

// //   const handleChange = (e) => {
// //     setFormData({ ...formData, [e.target.name]: e.target.value });
// //   };

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     setLoading(true);
// //     setMessage({ msg: "", msg_type: "" });

// //     try {
// //       const response = await authAPI.register(formData);
// //       if (response.data.msg_type === "success") {
// //         setMessage({ msg: response.data.msg, msg_type: "good" });
// //         setTimeout(() => {
// //           if (systemStatus.first_registration_will_be_admin) {
// //             navigate("/");
// //           } else {
// //             navigate("/home");
// //           }
// //         }, 2000);
// //       }
// //     } catch (error) {
// //       const errorMsg = error.response?.data?.msg || "Registration failed";
// //       const errorType = error.response?.data?.msg_type || "error";
// //       setMessage({ msg: errorMsg, msg_type: errorType });
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   if (systemStatus.has_users && (!user || !isAdmin())) {
// //     return (
// //       <div className="min-h-screen flex items-center justify-center bg-[#C0C9EE]">
// //         <div className="bg-white w-[420px] rounded-xl shadow-lg p-6 text-center">
// //           <h2 className="text-3xl font-semibold text-red-600 mb-4">
// //             Access Denied
// //           </h2>
// //           <p className="text-gray-700 mb-6">
// //             Only administrators can register new users in this system.
// //           </p>
// //           <Link
// //             to="/"
// //             className="bg-[#C0C9EE] text-white px-6 py-2 rounded-md hover:bg-[#04AA6D] transition-colors"
// //           >
// //             Back to Login
// //           </Link>
// //         </div>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="flex items-center justify-center min-h-screen bg-[#FF6B35] relative overflow-hidden">
// //       <div className="absolute inset-0 overflow-hidden">
// //         {/* Top-left curve */}
// //         <svg
// //           className="absolute -top-20 -left-20"
// //           width="800"
// //           height="600"
// //           viewBox="0 0 800 600"
// //           fill="none"
// //           xmlns="http://www.w3.org/2000/svg"
// //         >
// //           <path
// //             d="M0 0C200 0 400 100 600 200C700 250 800 300 800 400V0H0Z"
// //             fill="#FF8C42"
// //             opacity="0.9"
// //           />
// //           <path
// //             d="M0 50C180 50 380 130 580 220C680 270 780 320 780 420V0H0Z"
// //             fill="#FFB380"
// //             opacity="0.7"
// //           />
// //         </svg>

// //         {/* Bottom-right curve */}
// //         <svg
// //           className="absolute -bottom-20 -right-20"
// //           width="900"
// //           height="500"
// //           viewBox="0 0 900 500"
// //           fill="none"
// //           xmlns="http://www.w3.org/2000/svg"
// //         >
// //           <path
// //             d="M900 500C700 500 500 400 300 300C200 250 100 200 0 100V500H900Z"
// //             fill="#FF8C42"
// //             opacity="0.85"
// //           />
// //           <path
// //             d="M900 450C720 450 520 370 320 280C220 230 120 180 20 80V500H900Z"
// //             fill="#FFB380"
// //             opacity="0.65"
// //           />
// //         </svg>
// //       </div>

// //       <div className="bg-white rounded-2xl shadow-xl flex overflow-hidden max-w-4xl w-full relative z-10">
// //         {/* Right side - Form */}
// //         <div className="flex flex-col items-center justify-center w-full px-12 py-8">
// //           <div className="flex justify-center mb-4">
// //             <img
// //               src={registerImg}
// //               alt="Signup Illustration"
// //               className="w-28 h-28 object-contain"
// //             />
// //           </div>

// //           <h2 className="text-3xl font-bold text-gray-800 text-center mb-6">
// //             Sign up
// //           </h2>

// //           {message.msg && (
// //             <p
// //               className={`text-center font-semibold p-3 mb-4 rounded-2xl w-full max-w-md ${
// //                 message.msg_type === "good"
// //                   ? "text-green-600 bg-green-100 border border-green-400"
// //                   : "text-red-600 bg-red-100 border border-red-400"
// //               }`}
// //             >
// //               {message.msg}
// //             </p>
// //           )}

// //           <form
// //             onSubmit={handleSubmit}
// //             className="space-y-5 w-full max-w-md flex flex-col items-center"
// //           >
// //             <input
// //               type="text"
// //               name="name"
// //               placeholder="Name"
// //               value={formData.name}
// //               onChange={handleChange}
// //               required
// //               className="w-full h-12 px-4 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent"
// //             />

// //             <input
// //               type="email"
// //               name="email"
// //               placeholder="Email"
// //               value={formData.email}
// //               onChange={handleChange}
// //               required
// //               className="w-full h-12 px-4 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent"
// //             />

// //             <input
// //               type="password"
// //               name="password"
// //               placeholder="Password"
// //               value={formData.password}
// //               onChange={handleChange}
// //               required
// //               className="w-full h-12 px-4 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent"
// //             />

// //             <input
// //               type="password"
// //               name="confirm_password"
// //               placeholder="Confirm Password"
// //               value={formData.confirm_password}
// //               onChange={handleChange}
// //               required
// //               className="w-full h-12 px-4 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent"
// //             />

// //             <button
// //               type="submit"
// //               disabled={loading}
// //               className={`w-full h-12 text-white text-base font-semibold rounded-full transition-all duration-300 ${
// //                 loading
// //                   ? "bg-gray-400 cursor-not-allowed"
// //                   : "bg-[#FF6B35] hover:bg-[#FF5722] shadow-md hover:shadow-lg"
// //               }`}
// //             >
// //               {loading ? "Registering..." : "Sign up →"}
// //             </button>
// //           </form>

// //           <p className="mt-6 text-center text-gray-600">
// //             Already have an account?{" "}
// //             <Link
// //               to="/"
// //               className="text-indigo-600 font-semibold hover:underline"
// //             >
// //               Sign in
// //             </Link>
// //           </p>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default Register;
 







// import React, { useState, useEffect } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { authAPI } from "../utils/api";
// import { useAuth } from "../context/AuthContext";

// // Import your image from assets
// import registerImg from "../assets/register.png";

// const Register = () => {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     password: "",
//     confirm_password: "",
//   });
//   const [message, setMessage] = useState({ msg: "", msg_type: "" });
//   const [loading, setLoading] = useState(false);
//   const [systemStatus, setSystemStatus] = useState({
//     has_users: true,
//     first_registration_will_be_admin: false,
//   });
//   const navigate = useNavigate();
//   const { user, isAdmin } = useAuth();

//   useEffect(() => {
//     checkSystemStatus();
//     checkAccessPermissions();
//   }, [user]);

//   const checkSystemStatus = async () => {
//     try {
//       const response = await authAPI.getSystemStatus();
//       setSystemStatus(response.data);
//     } catch (error) {
//       console.error("Error checking system status:", error);
//     }
//   };

//   const checkAccessPermissions = () => {
//     if (systemStatus.has_users && user && !isAdmin()) {
//       setMessage({
//         msg: "Only administrators can register new users.",
//         msg_type: "error",
//       });
//     } else if (systemStatus.has_users && !user) {
//       setMessage({
//         msg: "Registration is restricted. Only administrators can register new users.",
//         msg_type: "error",
//       });
//     }
//   };

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage({ msg: "", msg_type: "" });

//     try {
//       const response = await authAPI.register(formData);
//       if (response.data.msg_type === "success") {
//         setMessage({ msg: response.data.msg, msg_type: "good" });
//         setTimeout(() => {
//           if (systemStatus.first_registration_will_be_admin) {
//             navigate("/");
//           } else {
//             navigate("/home");
//           }
//         }, 2000);
//       }
//     } catch (error) {
//       const errorMsg = error.response?.data?.msg || "Registration failed";
//       const errorType = error.response?.data?.msg_type || "error";
//       setMessage({ msg: errorMsg, msg_type: errorType });
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (systemStatus.has_users && (!user || !isAdmin())) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-[#C0C9EE]">
//         <div className="bg-white w-[420px] rounded-xl shadow-lg p-6 text-center">
//           <h2 className="text-3xl font-semibold text-red-600 mb-4">
//             Access Denied
//           </h2>
//           <p className="text-gray-700 mb-6">
//             Only administrators can register new users in this system.
//           </p>
//           <Link
//             to="/"
//             className="bg-[#C0C9EE] text-white px-6 py-2 rounded-md hover:bg-[#04AA6D] transition-colors"
//           >
//             Back to Login
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC]">
//       <div className="bg-white rounded-2xl shadow-xl flex overflow-hidden max-w-4xl w-full">
//         {/* Left side - Illustration */}
//         <div className="hidden md:flex flex-1 items-center justify-center bg-[#EEF1FB]">
//           <img
//             src={registerImg} // put your illustration file here
//             alt="Signup Illustration"
//             className="w-3/4"
//           />
//         </div>

//         {/* Right side - Form */}
//         <div className="flex-1 p-10">
//           <h2 className="text-3xl font-bold text-gray-800 text-center mb-6">
//             Sign up
//           </h2>

//           {message.msg && (
//             <p
//               className={`text-center font-semibold p-3 mb-4 rounded-md ${
//                 message.msg_type === "good"
//                   ? "text-green-600 bg-green-100 border border-green-400"
//                   : "text-red-600 bg-red-100 border border-red-400"
//               }`}
//             >
//               {message.msg}
//             </p>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-5">
//             <input
//               type="text"
//               name="name"
//               placeholder="Name"
//               value={formData.name}
//               onChange={handleChange}
//               required
//               className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
//             />

//             <input
//               type="email"
//               name="email"
//               placeholder="Email"
//               value={formData.email}
//               onChange={handleChange}
//               required
//               className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
//             />

//             <input
//               type="password"
//               name="password"
//               placeholder="Password"
//               value={formData.password}
//               onChange={handleChange}
//               required
//               className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
//             />

//             <input
//               type="password"
//               name="confirm_password"
//               placeholder="Confirm Password"
//               value={formData.confirm_password}
//               onChange={handleChange}
//               required
//               className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
//             />

//             <button
//               type="submit"
//               disabled={loading}
//               className={`w-full py-3 rounded-lg font-semibold transition ${
//                 loading
//                   ? "bg-gray-400 cursor-not-allowed"
//                   : "bg-indigo-500 text-white hover:bg-indigo-600"
//               }`}
//             >
//               {loading ? "Registering..." : "Sign up →"}
//             </button>
//           </form>

//           <p className="mt-6 text-center text-gray-600">
//             Already have an account?{" "}
//             <Link
//               to="/"
//               className="text-indigo-600 font-semibold hover:underline"
//             >
//               Sign in
//             </Link>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Register;








import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { authAPI } from "../utils/api";
import resetImg from "../assets/reset.jpg"; // <-- add your illustration image

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    password: "",
    confirm_password: "",
  });
  const [message, setMessage] = useState({ msg: "", msg_type: "" });
  const [loading, setLoading] = useState(false);
  const [validToken, setValidToken] = useState(false);
  const [checkingToken, setCheckingToken] = useState(true);
  const navigate = useNavigate();
  const { token } = useParams();

  useEffect(() => {
    checkTokenValidity();
  }, [token]);

  const checkTokenValidity = async () => {
    try {
      const response = await authAPI.showResetForm(token);
      if (response.data.msg_type === "success") {
        setValidToken(true);
      }
    } catch (error) {
      setMessage({
        msg: error.response?.data?.msg || "Invalid or expired reset link",
        msg_type: "error",
      });
      setValidToken(false);
    } finally {
      setCheckingToken(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ msg: "", msg_type: "" });

    if (formData.password !== formData.confirm_password) {
      setMessage({ msg: "Passwords do not match", msg_type: "error" });
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.resetPassword(token, formData);

      if (response.data.msg_type === "success") {
        setMessage({ msg: response.data.msg, msg_type: "good" });
        setTimeout(() => {
          navigate("/");
        }, 3000);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.msg || "Password reset failed";
      const errorType = error.response?.data?.msg_type || "error";
      setMessage({ msg: errorMsg, msg_type: errorType });
    } finally {
      setLoading(false);
    }
  };

  // ⏳ Checking token validity
  if (checkingToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Validating Reset Link...
          </h2>
          <p className="text-gray-500">
            Please wait while we validate your reset link...
          </p>
        </div>
      </div>
    );
  }

  // ❌ Invalid token
  if (!validToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Invalid Reset Link
          </h2>
          {message.msg && (
            <p className="mb-4 text-red-500 font-medium">{message.msg}</p>
          )}
          <p className="text-gray-600 mb-6">
            This password reset link is invalid or has expired.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/forgotpassword"
              className="bg-indigo-500 hover:bg-indigo-600 text-white py-2 px-4 rounded-lg transition"
            >
              Request New Reset Link
            </Link>
            <Link
              to="/"
              className="bg-gray-400 hover:bg-gray-500 text-white py-2 px-4 rounded-lg transition"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Valid token (reset form)
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="flex w-full max-w-4xl bg-white shadow-lg rounded-2xl overflow-hidden">
        {/* Left illustration */}
        <div className="hidden md:flex w-1/2 bg-gray-50 items-center justify-center p-8">
          <img src={resetImg} alt="Reset Password" className="w-3/4 h-auto" />
        </div>

        {/* Right form */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">🔒</div>
            <h2 className="text-2xl font-bold text-gray-800">
              Reset Your Password
            </h2>
          </div>

          {message.msg && (
            <p
              className={`text-center font-semibold py-2 px-3 rounded-md mb-4 ${
                message.msg_type === "error"
                  ? "bg-red-100 text-red-600 border border-red-400"
                  : "bg-green-100 text-green-600 border border-green-400"
              }`}
            >
              {message.msg}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <input
              type="password"
              name="password"
              placeholder="Password"
              minLength="6"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />

            <input
              type="password"
              name="confirm_password"
              placeholder="Confirm Password"
              minLength="6"
              required
              value={formData.confirm_password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition duration-200 disabled:bg-gray-400"
            >
              {loading ? "Updating..." : "Change"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
