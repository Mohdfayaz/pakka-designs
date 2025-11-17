// // File: src/Login_Pages/Login.jsx
// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { authAPI } from "../utils/api";
// import { useAuth } from "../context/AuthContext";
// import axios from "axios";
// import {
//   showBirthdayToast,
//   showAnniversaryToast,
//   showNewJoineeToast,
// } from "../utils/toastNotifications";

// const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5550";

// const Login = () => {
//   const [formData, setFormData] = useState({ email: "", password: "" });
//   const [message, setMessage] = useState({ msg: "", msg_type: "" });
//   const [loading, setLoading] = useState(false);
//   const [showPasswordChange, setShowPasswordChange] = useState(false);
//   const [passwordChangeData, setPasswordChangeData] = useState({
//     new_password: "",
//     confirm_password: "",
//   });

//   const { login } = useAuth();
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
//   };

//   const handlePasswordChangeInput = (e) => {
//     setPasswordChangeData((p) => ({ ...p, [e.target.name]: e.target.value }));
//   };

//   // Celebration check
//   const checkCelebrations = async (employeeId, employeeName) => {
//     try {
//       // Birthday
//       const birthdayRes = await axios.get(
//         `${API_BASE}/api/celebrations/today-birthdays`
//       );
//       const birthdayPeople = birthdayRes?.data?.data || [];
//       const isBirthday = birthdayPeople.some(
//         (p) =>
//           String(p.id) === String(employeeId) ||
//           String(p.emp_id) === String(employeeId) ||
//           String(p.Emp_id) === String(employeeId)
//       );
//       if (isBirthday) setTimeout(() => showBirthdayToast(employeeName), 1000);

//       // Work anniversary - USE THE ENHANCED ENDPOINT
//       const annRes = await axios.get(
//         `${API_BASE}/api/job-details/today-anniversaries-enhanced`
//       );
//       const annPeople = annRes?.data?.data || [];
//       const ann = annPeople.find(
//         (p) =>
//           String(p.id) === String(employeeId) ||
//           String(p.emp_id) === String(employeeId) ||
//           String(p.Emp_id) === String(employeeId)
//       );
//       if (ann) {
//         const years =
//           ann.years ?? ann.years_of_service ?? ann.yearsOfService ?? 1;
//         setTimeout(() => showAnniversaryToast(employeeName, years), 1500);
//       }

//       // New joinee - USE THE 30 DAYS ENDPOINT
//       const joineesRes = await axios.get(
//         `${API_BASE}/api/job-details/new-joinees-30days`
//       );
//       const joinees = joineesRes?.data?.data || [];
//       const isNewJoinee = joinees.some(
//         (p) =>
//           String(p.id) === String(employeeId) ||
//           String(p.emp_id) === String(employeeId) ||
//           String(p.Emp_id) === String(employeeId)
//       );
//       if (isNewJoinee) setTimeout(() => showNewJoineeToast(employeeName), 2000);
//     } catch (error) {
//       console.error("Failed to check celebrations:", error);
//     }
//   };

//   // ✅ Updated handleSubmit — fixes stale emp_code issue
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage({ msg: "", msg_type: "" });

//     try {
//       const response = await authAPI.login(formData);

//       if (response.data.msg_type === "success") {
//         const userData = response.data.user;

//         // 🔒 Clear all old cached identities
//         try {
//           localStorage.clear();
//           sessionStorage.clear();
//         } catch {}

//         // Extract clean identity
//         const empCode =
//           userData.Emp_id ||
//           userData.emp_id ||
//           userData.employee_code ||
//           userData.employeeId ||
//           null;

//         const employeeId = empCode || userData.id || userData.ID || null;
//         const employeeName =
//           userData.Display_name ||
//           userData.display_name ||
//           userData.name ||
//           `${userData.First_name || ""} ${userData.Last_name || ""}`.trim() ||
//           "there";

//         const emailNow = userData.email || userData.work_email || null;

//         // 🧽 Store the canonical authUser object that backend & UI both use
//         localStorage.setItem(
//           "authUser",
//           JSON.stringify({
//             Emp_id: empCode,
//             id: userData.id ?? null,
//             email: emailNow,
//             name: employeeName,
//           })
//         );

//         // Also store in "user" key for compatibility
//         localStorage.setItem(
//           "user",
//           JSON.stringify({
//             Emp_id: empCode,
//             emp_id: empCode,
//             id: userData.id ?? null,
//             email: emailNow,
//             name: employeeName,
//             Display_name: employeeName,
//           })
//         );
//         // Cleanup any legacy keys
//         ["user", "profile", "currentUser"].forEach((k) => {
//           try {
//             localStorage.removeItem(k);
//           } catch {}
//         });

//         // ✅ Call your existing login() to populate context
//         login(userData);

//         // Celebration check
//         if (employeeId) await checkCelebrations(employeeId, employeeName);

//         // Role routing
//         if (userData.role === "admin" || userData.role === "hr") {
//           navigate("/home");
//         } else {
//           navigate("/dashboard");
//         }
//       } else if (response.data.msg_type === "password_change_required") {
//         setShowPasswordChange(true);
//         setMessage({
//           msg: "Password change required. Please set a new password.",
//           msg_type: "info",
//         });
//       } else {
//         setMessage({
//           msg: response.data.msg || "Login failed",
//           msg_type: response.data.msg_type || "error",
//         });
//       }
//     } catch (error) {
//       const errorMsg = error.response?.data?.msg || "Login failed";
//       const errorType = error.response?.data?.msg_type || "error";

//       if (errorMsg.includes("Password expired")) {
//         setMessage({
//           msg: `${errorMsg} You can reset your password using the 'Forgot Password' link below.`,
//           msg_type: errorType,
//         });
//       } else {
//         setMessage({ msg: errorMsg, msg_type: errorType });
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handlePasswordChange = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage({ msg: "", msg_type: "" });

//     if (
//       passwordChangeData.new_password !== passwordChangeData.confirm_password
//     ) {
//       setMessage({ msg: "Passwords do not match", msg_type: "error" });
//       setLoading(false);
//       return;
//     }

//     if (passwordChangeData.new_password.length < 6) {
//       setMessage({
//         msg: "Password must be at least 6 characters long",
//         msg_type: "error",
//       });
//       setLoading(false);
//       return;
//     }

//     try {
//       await authAPI.forcePasswordChange({
//         email: formData.email,
//         new_password: passwordChangeData.new_password,
//         confirm_password: passwordChangeData.confirm_password,
//       });

//       setMessage({
//         msg: "Password updated successfully. Please log in again.",
//         msg_type: "good",
//       });

//       setShowPasswordChange(false);
//       setFormData({ email: formData.email, password: "" });
//       setPasswordChangeData({ new_password: "", confirm_password: "" });
//     } catch (error) {
//       const errorMsg = error.response?.data?.msg || "Password change failed";
//       setMessage({ msg: errorMsg, msg_type: "error" });
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Password change UI (unchanged)
//   if (showPasswordChange) {
//     return (
//       <div className="flex items-center justify-center h-screen bg-[#C0C9EE]">
//         <div className="bg-white w-[420px] p-8 rounded-xl shadow-lg">
//           <div className="text-3xl font-semibold text-center text-black mb-6">
//             Change Password
//           </div>

//           {message.msg && (
//             <p
//               className={`text-center font-bold p-3 mb-4 rounded-md ${
//                 message.msg_type === "error"
//                   ? "text-red-600 bg-red-100 border border-red-500"
//                   : message.msg_type === "good"
//                   ? "text-green-600 bg-green-100 border border-green-500"
//                   : "text-blue-600 bg-blue-100 border border-blue-500"
//               }`}
//             >
//               {message.msg}
//             </p>
//           )}

//           <form
//             onSubmit={handlePasswordChange}
//             className="border border-black rounded-lg p-6"
//           >
//             <div className="mb-6">
//               <label className="block text-lg font-medium text-black mb-2">
//                 New Password:
//               </label>
//               <input
//                 type="password"
//                 name="new_password"
//                 value={passwordChangeData.new_password}
//                 onChange={handlePasswordChangeInput}
//                 required
//                 minLength="6"
//                 placeholder="Enter new password"
//                 className="w-full h-11 px-3 border border-black rounded-md text-base focus:outline-none focus:ring-2 focus:ring-[#04AA6D]"
//               />
//             </div>

//             <div className="mb-6">
//               <label className="block text-lg font-medium text-black mb-2">
//                 Confirm New Password:
//               </label>
//               <input
//                 type="password"
//                 name="confirm_password"
//                 value={passwordChangeData.confirm_password}
//                 onChange={handlePasswordChangeInput}
//                 required
//                 minLength="6"
//                 placeholder="Confirm new password"
//                 className="w-full h-11 px-3 border border-black rounded-md text-base focus:outline-none focus:ring-2 focus:ring-[#04AA6D]"
//               />
//             </div>

//             <div className="mb-6">
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className={`w-full h-12 text-lg font-medium text-white rounded-md transition-all duration-300 ${
//                   loading
//                     ? "bg-gray-400 cursor-not-allowed"
//                     : "bg-[#C0C9EE] hover:bg-[#04AA6D] hover:scale-105"
//                 }`}
//               >
//                 {loading ? "Updating Password..." : "Update Password"}
//               </button>
//             </div>

//             <div className="text-center">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setShowPasswordChange(false);
//                   setMessage({ msg: "", msg_type: "" });
//                 }}
//                 className="text-[#04AA6D] hover:underline hover:text-[#037a52]"
//               >
//                 Back to Login
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     );
//   }

//   // Login UI (unchanged)
//   return (
//     <div className="flex h-screen bg-white">
//       {/* LEFT SIDE */}
//       <div className="flex-1 flex flex-col items-center justify-center px-12">
//         <h1 className="text-3xl font-bold text-orange-500 mb-6">
//           S2 INTEGRATORS
//         </h1>
//         <p className="text-center text-gray-700 leading-relaxed max-w-lg mb-6">
//           S2 Integrators is an IT solutions company that provides services in
//           software development, system integration, and digital transformation.
//           They focus on helping businesses streamline operations through cloud,
//           automation, and customized IT solutions. The company delivers
//           end-to-end support, from consulting to deployment and maintenance.
//           With expertise across multiple industries, they aim to enhance
//           efficiency, security, and scalability for clients.
//         </p>
//         <p className="italic mb-3">- Asley</p>
//         <img
//           src="https://i.pravatar.cc/150?img=12"
//           alt="testimonial"
//           className="w-20 h-20 rounded-full border-4 border-orange-400"
//         />
//       </div>

//       {/* RIGHT SIDE */}
//       <div className="flex-1 flex items-center justify-center bg-[white]">
//         <div className="bg-[#ffedcc] p-8 rounded-xl shadow-md w-[380px]">
//           <h2 className="text-xl font-bold text-center mb-4">S2 INTEGRATORS</h2>
//           <p className="text-center text-gray-600 mb-6">
//             Sign Up to join a wonderful community and great experience.
//           </p>

//           <button className="w-full py-2 mb-4 flex items-center justify-center border rounded-md bg-white hover:bg-gray-100">
//             <img
//               src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
//               alt="Google"
//               className="w-5 h-5 mr-2"
//             />
//             Sign in with Google
//           </button>

//           <div className="text-center text-gray-500 text-sm mb-4">
//             Or Sign In with E-mail
//           </div>

//           {message.msg && (
//             <p
//               className={`text-center font-bold p-2 mb-4 rounded-md ${
//                 message.msg_type === "error"
//                   ? "text-red-600 bg-red-100 border border-red-500"
//                   : message.msg_type === "good"
//                   ? "text-green-600 bg-green-100 border border-green-500"
//                   : "text-blue-600 bg-blue-100 border border-blue-500"
//               }`}
//             >
//               {message.msg}
//             </p>
//           )}

//           <form onSubmit={handleSubmit}>
//             <input
//               type="email"
//               name="email"
//               value={formData.email}
//               onChange={handleChange}
//               required
//               placeholder="E-mail"
//               className="w-full mb-4 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400"
//             />

//             <input
//               type="password"
//               name="password"
//               value={formData.password}
//               onChange={handleChange}
//               required
//               placeholder="Password"
//               className="w-full mb-4 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400"
//             />

//             <button
//               type="submit"
//               disabled={loading}
//               className={`w-full py-2 text-white font-semibold rounded-md transition ${
//                 loading
//                   ? "bg-gray-400 cursor-not-allowed"
//                   : "bg-orange-400 hover:bg-orange-500"
//               }`}
//             >
//               {loading ? "Logging in..." : "Login"}
//             </button>
//           </form>

//           <div className="mt-4 text-center">
//             <Link
//               to="/forgotpassword"
//               className="text-orange-600 hover:underline text-sm"
//             >
//               Forget Password?
//             </Link>
//           </div>

//           <div className="mt-4 text-center text-sm">
//             Don't have an account?{" "}
//             <Link to="/register" className="text-orange-600 hover:underline">
//               Signup
//             </Link>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;






// File: src/Login_Pages/Login.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import {
  showBirthdayToast,
  showAnniversaryToast,
  showNewJoineeToast,
} from "../utils/toastNotifications";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5550";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState({ msg: "", msg_type: "" });
  const [loading, setLoading] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordChangeData, setPasswordChangeData] = useState({
    new_password: "",
    confirm_password: "",
  });

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handlePasswordChangeInput = (e) => {
    setPasswordChangeData((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  // Celebration check
  // const checkCelebrations = async (employeeId, employeeName) => {
  //   try {
  //     // Birthday
  //     const birthdayRes = await axios.get(`${API_BASE}/api/celebrations/today-birthdays`);
  //     const birthdayPeople = birthdayRes?.data?.data || [];
  //     const isBirthday = birthdayPeople.some(
  //       (p) =>
  //         String(p.id) === String(employeeId) ||
  //         String(p.emp_id) === String(employeeId) ||
  //         String(p.Emp_id) === String(employeeId)
  //     );
  //     if (isBirthday) setTimeout(() => showBirthdayToast(employeeName), 1000);

  //     // Work anniversary
  //     const annRes = await axios.get(`${API_BASE}/api/job-details/today-anniversaries`);
  //     const annPeople = annRes?.data?.data || [];
  //     const ann = annPeople.find(
  //       (p) =>
  //         String(p.id) === String(employeeId) ||
  //         String(p.emp_id) === String(employeeId) ||
  //         String(p.Emp_id) === String(employeeId)
  //     );
  //     if (ann) {
  //       const years = ann.years ?? ann.years_of_service ?? ann.yearsOfService ?? 1;
  //       setTimeout(() => showAnniversaryToast(employeeName, years), 1500);
  //     }

  //     // New joinee
  //     const joineesRes = await axios.get(`${API_BASE}/api/job-details/new-joinees`);
  //     const joinees = joineesRes?.data?.data || [];
  //     const isNewJoinee = joinees.some(
  //       (p) =>
  //         String(p.id) === String(employeeId) ||
  //         String(p.emp_id) === String(employeeId) ||
  //         String(p.Emp_id) === String(employeeId)
  //     );
  //     if (isNewJoinee) setTimeout(() => showNewJoineeToast(employeeName), 2000);
  //   } catch (error) {
  //     console.error("Failed to check celebrations:", error);
  //   }
  // };

  // Celebration check
  const checkCelebrations = async (employeeId, employeeName) => {
    try {
      // Birthday
      const birthdayRes = await axios.get(
        `${API_BASE}/api/celebrations/today-birthdays`
      );
      const birthdayPeople = birthdayRes?.data?.data || [];
      const isBirthday = birthdayPeople.some(
        (p) =>
          String(p.id) === String(employeeId) ||
          String(p.emp_id) === String(employeeId) ||
          String(p.Emp_id) === String(employeeId)
      );
      if (isBirthday) setTimeout(() => showBirthdayToast(employeeName), 1000);

      // Work anniversary - USE THE ENHANCED ENDPOINT
      const annRes = await axios.get(
        `${API_BASE}/api/job-details/today-anniversaries-enhanced`
      );
      const annPeople = annRes?.data?.data || [];
      const ann = annPeople.find(
        (p) =>
          String(p.id) === String(employeeId) ||
          String(p.emp_id) === String(employeeId) ||
          String(p.Emp_id) === String(employeeId)
      );
      if (ann) {
        const years =
          ann.years ?? ann.years_of_service ?? ann.yearsOfService ?? 1;
        setTimeout(() => showAnniversaryToast(employeeName, years), 1500);
      }

      // New joinee - USE THE 30 DAYS ENDPOINT
      const joineesRes = await axios.get(
        `${API_BASE}/api/job-details/new-joinees-30days`
      );
      const joinees = joineesRes?.data?.data || [];
      const isNewJoinee = joinees.some(
        (p) =>
          String(p.id) === String(employeeId) ||
          String(p.emp_id) === String(employeeId) ||
          String(p.Emp_id) === String(employeeId)
      );
      if (isNewJoinee) setTimeout(() => showNewJoineeToast(employeeName), 2000);
    } catch (error) {
      console.error("Failed to check celebrations:", error);
    }
  };

  // ✅ Updated handleSubmit — fixes stale emp_code issue
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ msg: "", msg_type: "" });

    try {
      const response = await authAPI.login(formData);

      if (response.data.msg_type === "success") {
        const userData = response.data.user;

        // 🔒 Clear all old cached identities
        try {
          localStorage.clear();
          sessionStorage.clear();
        } catch {}

        // Extract clean identity
        const empCode =
          userData.Emp_id ||
          userData.emp_id ||
          userData.employee_code ||
          userData.employeeId ||
          null;

        const employeeId = empCode || userData.id || userData.ID || null;
        const employeeName =
          userData.Display_name ||
          userData.display_name ||
          userData.name ||
          `${userData.First_name || ""} ${userData.Last_name || ""}`.trim() ||
          "there";

        const emailNow = userData.email || userData.work_email || null;

        // 🧽 Store the canonical authUser object that backend & UI both use
        localStorage.setItem(
          "authUser",
          JSON.stringify({
            Emp_id: empCode,
            id: userData.id ?? null,
            email: emailNow,
            name: employeeName,
          })
        );

        // Cleanup any legacy keys
        ["user", "profile", "currentUser"].forEach((k) => {
          try {
            localStorage.removeItem(k);
          } catch {}
        });

        // ✅ Call your existing login() to populate context
        login(userData);

        // Celebration check
        if (employeeId) await checkCelebrations(employeeId, employeeName);

        // Role routing
        if (userData.role === "admin" || userData.role === "hr") {
          navigate("/home");
        } else {
          navigate("/dashboard");
        }
      } else if (response.data.msg_type === "password_change_required") {
        setShowPasswordChange(true);
        setMessage({
          msg: "Password change required. Please set a new password.",
          msg_type: "info",
        });
      } else {
        setMessage({
          msg: response.data.msg || "Login failed",
          msg_type: response.data.msg_type || "error",
        });
      }
    } catch (error) {
      const errorMsg = error.response?.data?.msg || "Login failed";
      const errorType = error.response?.data?.msg_type || "error";

      if (errorMsg.includes("Password expired")) {
        setMessage({
          msg: `${errorMsg} You can reset your password using the 'Forgot Password' link below.`,
          msg_type: errorType,
        });
      } else {
        setMessage({ msg: errorMsg, msg_type: errorType });
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ msg: "", msg_type: "" });

    if (
      passwordChangeData.new_password !== passwordChangeData.confirm_password
    ) {
      setMessage({ msg: "Passwords do not match", msg_type: "error" });
      setLoading(false);
      return;
    }

    if (passwordChangeData.new_password.length < 6) {
      setMessage({
        msg: "Password must be at least 6 characters long",
        msg_type: "error",
      });
      setLoading(false);
      return;
    }

    try {
      await authAPI.forcePasswordChange({
        email: formData.email,
        new_password: passwordChangeData.new_password,
        confirm_password: passwordChangeData.confirm_password,
      });

      setMessage({
        msg: "Password updated successfully. Please log in again.",
        msg_type: "good",
      });

      setShowPasswordChange(false);
      setFormData({ email: formData.email, password: "" });
      setPasswordChangeData({ new_password: "", confirm_password: "" });
    } catch (error) {
      const errorMsg = error.response?.data?.msg || "Password change failed";
      setMessage({ msg: errorMsg, msg_type: "error" });
    } finally {
      setLoading(false);
    }
  };

  // Password change UI (unchanged)
  if (showPasswordChange) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#C0C9EE]">
        <div className="bg-white w-[420px] p-8 rounded-xl shadow-lg">
          <div className="text-3xl font-semibold text-center text-black mb-6">
            Change Password
          </div>

          {message.msg && (
            <p
              className={`text-center font-bold p-3 mb-4 rounded-md ${
                message.msg_type === "error"
                  ? "text-red-600 bg-red-100 border border-red-500"
                  : message.msg_type === "good"
                  ? "text-green-600 bg-green-100 border border-green-500"
                  : "text-blue-600 bg-blue-100 border border-blue-500"
              }`}
            >
              {message.msg}
            </p>
          )}

          <form
            onSubmit={handlePasswordChange}
            className="border border-black rounded-lg p-6"
          >
            <div className="mb-6">
              <label className="block text-lg font-medium text-black mb-2">
                New Password:
              </label>
              <input
                type="password"
                name="new_password"
                value={passwordChangeData.new_password}
                onChange={handlePasswordChangeInput}
                required
                minLength="6"
                placeholder="Enter new password"
                className="w-full h-11 px-3 border border-black rounded-md text-base focus:outline-none focus:ring-2 focus:ring-[#04AA6D]"
              />
            </div>

            <div className="mb-6">
              <label className="block text-lg font-medium text-black mb-2">
                Confirm New Password:
              </label>
              <input
                type="password"
                name="confirm_password"
                value={passwordChangeData.confirm_password}
                onChange={handlePasswordChangeInput}
                required
                minLength="6"
                placeholder="Confirm new password"
                className="w-full h-11 px-3 border border-black rounded-md text-base focus:outline-none focus:ring-2 focus:ring-[#04AA6D]"
              />
            </div>

            <div className="mb-6">
              <button
                type="submit"
                disabled={loading}
                className={`w-full h-12 text-lg font-medium text-white rounded-md transition-all duration-300 ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-[#C0C9EE] hover:bg-[#04AA6D] hover:scale-105"
                }`}
              >
                {loading ? "Updating Password..." : "Update Password"}
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setShowPasswordChange(false);
                  setMessage({ msg: "", msg_type: "" });
                }}
                className="text-[#04AA6D] hover:underline hover:text-[#037a52]"
              >
                Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Login UI (unchanged)
  return (
    <div className="flex h-screen bg-white">
      {/* LEFT SIDE */}
      <div className="flex-1 flex flex-col items-center justify-center px-12">
        <h1 className="text-3xl font-bold text-orange-500 mb-6">
          S2 INTEGRATORS
        </h1>
        <p className="text-center text-gray-700 leading-relaxed max-w-lg mb-6">
          S2 Integrators is an IT solutions company that provides services in
          software development, system integration, and digital transformation.
          They focus on helping businesses streamline operations through cloud,
          automation, and customized IT solutions. The company delivers
          end-to-end support, from consulting to deployment and maintenance.
          With expertise across multiple industries, they aim to enhance
          efficiency, security, and scalability for clients.
        </p>
        <p className="italic mb-3">- Asley</p>
        <img
          src="https://i.pravatar.cc/150?img=12"
          alt="testimonial"
          className="w-20 h-20 rounded-full border-4 border-orange-400"
        />
      </div>

      {/* RIGHT SIDE */}
      <div className="flex-1 flex items-center justify-center bg-[white]">
        <div className="bg-[#ffedcc] p-8 rounded-xl shadow-md w-[380px]">
          <h2 className="text-xl font-bold text-center mb-4">S2 INTEGRATORS</h2>
          <p className="text-center text-gray-600 mb-6">
            Sign Up to join a wonderful community and great experience.
          </p>

          <button className="w-full py-2 mb-4 flex items-center justify-center border rounded-md bg-white hover:bg-gray-100">
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt="Google"
              className="w-5 h-5 mr-2"
            />
            Sign in with Google
          </button>

          <div className="text-center text-gray-500 text-sm mb-4">
            Or Sign In with E-mail
          </div>

          {message.msg && (
            <p
              className={`text-center font-bold p-2 mb-4 rounded-md ${
                message.msg_type === "error"
                  ? "text-red-600 bg-red-100 border border-red-500"
                  : message.msg_type === "good"
                  ? "text-green-600 bg-green-100 border border-green-500"
                  : "text-blue-600 bg-blue-100 border border-blue-500"
              }`}
            >
              {message.msg}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="E-mail"
              className="w-full mb-4 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400"
            />

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Password"
              className="w-full mb-4 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400"
            />

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 text-white font-semibold rounded-md transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-orange-400 hover:bg-orange-500"
              }`}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link
              to="/forgotpassword"
              className="text-orange-600 hover:underline text-sm"
            >
              Forget Password?
            </Link>
          </div>

          <div className="mt-4 text-center text-sm">
            Don't have an account?{" "}
            <Link to="/register" className="text-orange-600 hover:underline">
              Signup
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
