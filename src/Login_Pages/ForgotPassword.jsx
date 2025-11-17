// // import React, { useState } from 'react';
// // import { Link } from 'react-router-dom';
// // import { authAPI } from '../utils/api';

// // const ForgotPassword = () => {
// //   const [email, setEmail] = useState('');
// //   const [message, setMessage] = useState({ msg: '', msg_type: '' });
// //   const [loading, setLoading] = useState(false);
// //   const [emailSent, setEmailSent] = useState(false);

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     setLoading(true);
// //     setMessage({ msg: '', msg_type: '' });

// //     // Basic email validation
// //     if (!email) {
// //       setMessage({ msg: 'Please enter your email address', msg_type: 'error' });
// //       setLoading(false);
// //       return;
// //     }

// //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// //     if (!emailRegex.test(email)) {
// //       setMessage({ msg: 'Please enter a valid email address', msg_type: 'error' });
// //       setLoading(false);
// //       return;
// //     }

// //     try {
// //       const response = await authAPI.forgotPassword(email);
      
// //       if (response.data.msg_type === 'success') {
// //         setEmailSent(true);
// //         setMessage({
// //           msg: response.data.msg,
// //           msg_type: 'good'
// //         });
// //       }
// //     } catch (error) {
// //       const errorMsg = error.response?.data?.msg || 'Failed to send reset email. Please try again.';
// //       setMessage({ msg: errorMsg, msg_type: 'error' });
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   return (
// //     <div className="container">
// //       <div className="text">Forgot Password</div>
      
// //       {message.msg && (
// //         <p className={message.msg_type}>{message.msg}</p>
// //       )}

// //       {!emailSent ? (
// //         <form onSubmit={handleSubmit}>
// //           <div className="data">
// //             <label htmlFor="email">Enter your registered email:</label>
// //             <input
// //               type="email"
// //               id="email"
// //               name="email"
// //               value={email}
// //               onChange={(e) => setEmail(e.target.value)}
// //               placeholder="your-email@example.com"
// //               required
// //             />
// //           </div>

// //           <div className="btn">
// //             <button type="submit" disabled={loading}>
// //               {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
// //             </button>
// //           </div>

// //           <div className="signup-link">
// //             Remember your password? <Link to="/login">Login here</Link>
// //           </div>
// //         </form>
// //       ) : (
// //         <div style={{ textAlign: 'center', padding: '20px 0' }}>
// //           <h3 style={{ color: '#04AA6D', marginBottom: '15px' }}>Email Sent!</h3>
// //           <p style={{ marginBottom: '15px' }}>
// //             We've sent a password reset link to <strong>{email}</strong>
// //           </p>
// //           <p style={{ fontSize: '14px', color: '#666', marginBottom: '20px' }}>
// //             The link will expire in 15 minutes. Please check your inbox and spam folder.
// //           </p>
          
// //           <div style={{ marginTop: '20px' }}>
// //             <button
// //               onClick={() => {
// //                 setEmailSent(false);
// //                 setEmail('');
// //                 setMessage({ msg: '', msg_type: '' });
// //               }}
// //               style={{
// //                 background: '#C0C9EE',
// //                 color: 'white',
// //                 border: 'none',
// //                 padding: '10px 20px',
// //                 borderRadius: '6px',
// //                 cursor: 'pointer',
// //                 marginRight: '10px'
// //               }}
// //             >
// //               Send to Different Email
// //             </button>
            
// //             <Link
// //               to="/login"
// //               style={{
// //                 background: '#04AA6D',
// //                 color: 'white',
// //                 border: 'none',
// //                 padding: '10px 20px',
// //                 borderRadius: '6px',
// //                 textDecoration: 'none',
// //                 display: 'inline-block'
// //               }}
// //             >
// //               Back to Login
// //             </Link>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // };

// // export default ForgotPassword;




// // import React, { useState } from "react";
// // import { Link } from "react-router-dom";
// // import { authAPI } from "../utils/api";

// // const ForgotPassword = () => {
// //   const [email, setEmail] = useState("");
// //   const [message, setMessage] = useState({ msg: "", msg_type: "" });
// //   const [loading, setLoading] = useState(false);
// //   const [emailSent, setEmailSent] = useState(false);

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     setLoading(true);
// //     setMessage({ msg: "", msg_type: "" });

// //     if (!email) {
// //       setMessage({
// //         msg: "Please enter your email address",
// //         msg_type: "error",
// //       });
// //       setLoading(false);
// //       return;
// //     }

// //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// //     if (!emailRegex.test(email)) {
// //       setMessage({
// //         msg: "Please enter a valid email address",
// //         msg_type: "error",
// //       });
// //       setLoading(false);
// //       return;
// //     }

// //     try {
// //       const response = await authAPI.forgotPassword(email);

// //       if (response.data.msg_type === "success") {
// //         setEmailSent(true);
// //         setMessage({
// //           msg: response.data.msg,
// //           msg_type: "good",
// //         });
// //       }
// //     } catch (error) {
// //       const errorMsg =
// //         error.response?.data?.msg ||
// //         "Failed to send reset email. Please try again.";
// //       setMessage({ msg: errorMsg, msg_type: "error" });
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   return (
// //     <div className="flex items-center justify-center min-h-screen bg-indigo-100 px-4">
// //       <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8">
// //         <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
// //           Forgot Password
// //         </h2>

// //         {message.msg && (
// //           <p
// //             className={`text-center font-semibold py-2 px-3 rounded-md mb-4 ${
// //               message.msg_type === "error"
// //                 ? "bg-red-100 text-red-600 border border-red-400"
// //                 : "bg-green-100 text-green-600 border border-green-400"
// //             }`}
// //           >
// //             {message.msg}
// //           </p>
// //         )}

// //         {!emailSent ? (
// //           <form onSubmit={handleSubmit} className="space-y-5">
// //             <div>
// //               <label
// //                 htmlFor="email"
// //                 className="block text-sm font-medium text-gray-700 mb-2"
// //               >
// //                 Enter your registered email:
// //               </label>
// //               <input
// //                 type="email"
// //                 id="email"
// //                 name="email"
// //                 placeholder="your-email@example.com"
// //                 value={email}
// //                 onChange={(e) => setEmail(e.target.value)}
// //                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
// //                 required
// //               />
// //             </div>

// //             <button
// //               type="submit"
// //               disabled={loading}
// //               className="w-full py-2 px-4 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition duration-200 disabled:bg-gray-400"
// //             >
// //               {loading ? "Sending Reset Link..." : "Send Reset Link"}
// //             </button>

// //             <div className="text-center text-sm">
// //               Remember your password?{" "}
// //               <Link
// //                 to="/"
// //                 className="text-indigo-500 hover:underline font-medium"
// //               >
// //                 Login here
// //               </Link>
// //             </div>
// //           </form>
// //         ) : (
// //           <div className="text-center space-y-4">
// //             <h3 className="text-xl font-semibold text-green-600">
// //               Email Sent!
// //             </h3>
// //             <p className="text-gray-700">
// //               We've sent a password reset link to{" "}
// //               <span className="font-semibold">{email}</span>.
// //             </p>
// //             <p className="text-gray-500 text-sm">
// //               The link will expire in 15 minutes. Please check your inbox and
// //               spam folder.
// //             </p>

// //             <div className="flex justify-center gap-4 mt-6">
// //               <button
// //                 onClick={() => {
// //                   setEmailSent(false);
// //                   setEmail("");
// //                   setMessage({ msg: "", msg_type: "" });
// //                 }}
// //                 className="bg-indigo-400 hover:bg-indigo-500 text-white py-2 px-4 rounded-lg transition"
// //               >
// //                 Send to Different Email
// //               </button>

// //               <Link
// //                 to="/"
// //                 className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition"
// //               >
// //                 Back to Login
// //               </Link>
// //             </div>
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // };

// // export default ForgotPassword;





// // import React, { useState } from "react";
// // import { Link } from "react-router-dom";
// // import { authAPI } from "../utils/api";
// // import forgotImg from "../assets/forgot.png"; // <-- Add your illustration image here

// // const ForgotPassword = () => {
// //   const [email, setEmail] = useState("");
// //   const [message, setMessage] = useState({ msg: "", msg_type: "" });
// //   const [loading, setLoading] = useState(false);
// //   const [emailSent, setEmailSent] = useState(false);

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     setLoading(true);
// //     setMessage({ msg: "", msg_type: "" });

// //     if (!email) {
// //       setMessage({ msg: "Please enter your email address", msg_type: "error" });
// //       setLoading(false);
// //       return;
// //     }

// //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// //     if (!emailRegex.test(email)) {
// //       setMessage({ msg: "Please enter a valid email address", msg_type: "error" });
// //       setLoading(false);
// //       return;
// //     }

// //     try {
// //       const response = await authAPI.forgotPassword(email);
// //       if (response.data.msg_type === "success") {
// //         setEmailSent(true);
// //         setMessage({ msg: response.data.msg, msg_type: "good" });
// //       }
// //     } catch (error) {
// //       const errorMsg =
// //         error.response?.data?.msg || "Failed to send reset email. Please try again.";
// //       setMessage({ msg: errorMsg, msg_type: "error" });
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   return (
// //     <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-sky-400 to-blue-500 px-4">
// //       <div className="bg-white rounded-2xl shadow-xl flex flex-col md:flex-row w-full max-w-4xl overflow-hidden">
// //         {/* Illustration Section */}
// //         <div className="hidden md:flex w-1/2 items-center justify-center bg-white">
// //           <img src={forgotImg} alt="Forgot Password" className="w-80 h-80" />
// //         </div>

// //         {/* Form Section */}
// //         <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
// //           <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
// //             Forgot <span className="text-blue-500">Your Password?</span>
// //           </h2>

// //           {message.msg && (
// //             <p
// //               className={`text-center font-semibold py-2 px-3 rounded-md mb-4 ${
// //                 message.msg_type === "error"
// //                   ? "bg-red-100 text-red-600 border border-red-400"
// //                   : "bg-green-100 text-green-600 border border-green-400"
// //               }`}
// //             >
// //               {message.msg}
// //             </p>
// //           )}

// //           {!emailSent ? (
// //             <form onSubmit={handleSubmit} className="space-y-5">
// //               <input
// //                 type="email"
// //                 id="email"
// //                 name="email"
// //                 placeholder="Email Address"
// //                 value={email}
// //                 onChange={(e) => setEmail(e.target.value)}
// //                 className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
// //                 required
// //               />

// //               <button
// //                 type="submit"
// //                 disabled={loading}
// //                 className="w-full py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition duration-200 disabled:bg-gray-400 font-semibold"
// //               >
// //                 {loading ? "Sending Reset Link..." : "RESET PASSWORD"}
// //               </button>

// //               <div className="text-center text-sm">
// //                 <Link
// //                   to="/"
// //                   className="text-gray-500 hover:underline font-medium"
// //                 >
// //                   Back to Sign In
// //                 </Link>
// //               </div>
// //             </form>
// //           ) : (
// //             <div className="text-center space-y-4">
// //               <h3 className="text-xl font-semibold text-green-600">
// //                 Email Sent!
// //               </h3>
// //               <p className="text-gray-700">
// //                 We've sent a password reset link to{" "}
// //                 <span className="font-semibold">{email}</span>.
// //               </p>
// //               <p className="text-gray-500 text-sm">
// //                 The link will expire in 15 minutes. Please check your inbox and
// //                 spam folder.
// //               </p>

// //               <div className="flex justify-center gap-4 mt-6">
// //                 <button
// //                   onClick={() => {
// //                     setEmailSent(false);
// //                     setEmail("");
// //                     setMessage({ msg: "", msg_type: "" });
// //                   }}
// //                   className="bg-blue-400 hover:bg-blue-500 text-white py-2 px-4 rounded-lg transition"
// //                 >
// //                   Send to Different Email
// //                 </button>

// //                 <Link
// //                   to="/"
// //                   className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition"
// //                 >
// //                   Back to Login
// //                 </Link>
// //               </div>
// //             </div>
// //           )}
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default ForgotPassword;


// // anitha code starts here  code 14-11-2025



 
// // import React, { useState } from "react";
// // import { Link } from "react-router-dom";
// // import { authAPI } from "../utils/api";
// // import forgotImg from "../assets/forgot.png"; // <-- Add your illustration image here

// // const ForgotPassword = () => {
// //   const [email, setEmail] = useState("");
// //   const [message, setMessage] = useState({ msg: "", msg_type: "" });
// //   const [loading, setLoading] = useState(false);
// //   const [emailSent, setEmailSent] = useState(false);

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     setLoading(true);
// //     setMessage({ msg: "", msg_type: "" });

// //     if (!email) {
// //       setMessage({ msg: "Please enter your email address", msg_type: "error" });
// //       setLoading(false);
// //       return;
// //     }

// //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// //     if (!emailRegex.test(email)) {
// //       setMessage({
// //         msg: "Please enter a valid email address",
// //         msg_type: "error",
// //       });
// //       setLoading(false);
// //       return;
// //     }

// //     try {
// //       const response = await authAPI.forgotPassword(email);
// //       if (response.data.msg_type === "success") {
// //         setEmailSent(true);
// //         setMessage({ msg: response.data.msg, msg_type: "good" });
// //       }
// //     } catch (error) {
// //       const errorMsg =
// //         error.response?.data?.msg ||
// //         "Failed to send reset email. Please try again.";
// //       setMessage({ msg: errorMsg, msg_type: "error" });
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   return (
// //     <div className="flex items-center justify-center min-h-screen bg-[#FF6B35] relative overflow-hidden">
// //       {" "}
// //       {/* Curved background waves - like the image */}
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
// //       <div className="bg-[#ffedcc] w-[1200px] h-[800px] p-10 rounded-3xl shadow-2xl relative z-10 backdrop-blur-sm">
// //         {/* Illustration Section */}
// //         <div className="flex items-center">
// //           <div className="w-10 h-10 bg-[#FF6B35] rounded-lg flex items-center justify-center">
// //             <span className="text-white font-bold text-xl">P</span>
// //           </div>
// //           <span className="ml-3 text-2xl font-semibold text-gray-800">
// //             Pakka
// //           </span>
// //         </div>
// //         <div className="absolute top-4 right-6 text-sm">
// //           <span className="text-gray-500">Don’t have an account?</span>{" "}
// //           <Link
// //             to="/register"
// //             className="text-orange-500 font-medium hover:underline"
// //           >
// //             Register Now
// //           </Link>
// //         </div>

// //         <div className="flex justify-center items-center mt-[80px]">
// //           <div className=" w-[500px] ">
// //             <div className="flex justify-center mb-4">
// //               <img
// //                 src={forgotImg}
// //                 alt="Forgot Password"
// //                 className="w-28 h-28 object-contain"
// //               />
// //             </div>

// //             <h2 className="text-center text-2xl font-bold text-gray-800 mb-2">
// //               Forgot your password?
// //             </h2>

// //             <p className="text-center text-gray-500 text-sm mb-10">
// //               Enter your email so that we can send you a password reset link.
// //             </p>

// //             {message.msg && (
// //               <p
// //                 className={`text-center py-2 mb-4 rounded-md w-[460px] ml-80 ${
// //                   message.msg_type === "error"
// //                     ? "bg-red-100 text-red-600 border border-red-400"
// //                     : "bg-green-100 text-green-600 border border-green-400"
// //                 }`}
// //               >
// //                 {message.msg}
// //               </p>
// //             )}

// //             {!emailSent ? (
// //               <form onSubmit={handleSubmit} className="space-y-5">
// //                 <div>
// //                   <label
// //                     htmlFor="email"
// //                     className="block text-sm font-medium text-gray-700 mb-1"
// //                   >
// //                     Email
// //                   </label>
// //                   <input
// //                     type="email"
// //                     id="email"
// //                     name="email"
// //                     placeholder="Email Address"
// //                     value={email}
// //                     onChange={(e) => setEmail(e.target.value)}
// //                     className="w-full h-12 px-4 border border-gray-300 bg-white rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6B35] focus:border-transparent"
// //                     required
// //                   />
// //                 </div>

// //                 <button
// //                   type="submit"
// //                   disabled={loading}
// //                   className="w-full py-3 bg-orange-500 text-white rounded-2xl hover:bg-orange-600 transition duration-200 disabled:bg-gray-400 font-semibold"
// //                 >
// //                   {loading ? "Sending Reset Link..." : "RESET PASSWORD"}
// //                 </button>

// //                 <div className="text-center text-sm">
// //                   <Link
// //                     to="/"
// //                     className="text-gray-500 hover:underline font-medium"
// //                   >
// //                     Back to Sign In
// //                   </Link>
// //                 </div>
// //               </form>
// //             ) : (
// //               <div className="text-center ">
// //                 <h3 className="text-lg font-semibold text-green-600 mb-2">
// //                   Email Sent!
// //                 </h3>
// //                 <p className="text-gray-600 text-sm mb-4">
// //                   We’ve sent a reset link to{" "}
// //                   <span className="font-medium">{email}</span>.
// //                   <br /> Please check your inbox or spam folder.
// //                 </p>

// //                 <button
// //                   onClick={() => {
// //                     setEmailSent(false);
// //                     setEmail("");
// //                     setMessage({ msg: "", msg_type: "" });
// //                   }}
// //                   className="w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
// //                 >
// //                   Send to Different Email
// //                 </button>

// //                 <div className="mt-3">
// //                   <Link
// //                     to="/"
// //                     className="text-gray-500 text-sm hover:underline"
// //                   >
// //                     Back to Login
// //                   </Link>
// //                 </div>
// //               </div>
// //             )}
// //           </div>
// //         </div>

// //         <div className="mt-8 pt-6 border-t border-gray-200 flex justify-between text-xs text-gray-500">
// //           <span>Copyright ©2023</span>
// //           <Link to="/privacy" className="hover:text-gray-700">
// //             Privacy Policy
// //           </Link>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default ForgotPassword;
 
 
 
 
 
 
 
 



// // anitha second code starts here  code 14-11-2025
// import React, { useState } from "react";

// import { Link } from "react-router-dom";

// import { authAPI } from "../utils/api";

// import forgotImg from "../assets/forgot.png";

// const ForgotPassword = () => {
//   const [email, setEmail] = useState("");

//   const [message, setMessage] = useState({ msg: "", msg_type: "" });

//   const [loading, setLoading] = useState(false);

//   const [emailSent, setEmailSent] = useState(false);

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     setLoading(true);

//     setMessage({ msg: "", msg_type: "" });

//     if (!email) {
//       setMessage({ msg: "Please enter your email address", msg_type: "error" });

//       setLoading(false);

//       return;
//     }

//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//     if (!emailRegex.test(email)) {
//       setMessage({
//         msg: "Please enter a valid email address",
//         msg_type: "error",
//       });

//       setLoading(false);

//       return;
//     }

//     try {
//       const response = await authAPI.forgotPassword(email);

//       if (response.data.msg_type === "success") {
//         setEmailSent(true);

//         setMessage({ msg: response.data.msg, msg_type: "good" });
//       }
//     } catch (error) {
//       const errorMsg =
//         error.response?.data?.msg ||
//         "Failed to send reset email. Please try again.";

//       setMessage({ msg: errorMsg, msg_type: "error" });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex items-center justify-center min-h-screen bg-[#FF6B35] relative overflow-hidden">
//       {/* Curved background waves */}
//       <div className="absolute inset-0 overflow-hidden">
//         {/* Top-left curve */}
//         <svg
//           className="absolute -top-20 -left-20"
//           width="800"
//           height="600"
//           viewBox="0 0 800 600"
//           fill="none"
//           xmlns="http://www.w3.org/2000/svg"
//         >
//           <path
//             d="M0 0C200 0 400 100 600 200C700 250 800 300 800 400V0H0Z"
//             fill="#FF8C42"
//             opacity="0.9"
//           />
//           <path
//             d="M0 50C180 50 380 130 580 220C680 270 780 320 780 420V0H0Z"
//             fill="#FFB380"
//             opacity="0.7"
//           />
//         </svg>

//         {/* Bottom-right curve */}
//         <svg
//           className="absolute -bottom-20 -right-20"
//           width="900"
//           height="500"
//           viewBox="0 0 900 500"
//           fill="none"
//           xmlns="http://www.w3.org/2000/svg"
//         >
//           <path
//             d="M900 500C700 500 500 400 300 300C200 250 100 200 0 100V500H900Z"
//             fill="#FF8C42"
//             opacity="0.85"
//           />
//           <path
//             d="M900 450C720 450 520 370 320 280C220 230 120 180 20 80V500H900Z"
//             fill="#FFB380"
//             opacity="0.65"
//           />
//         </svg>
//       </div>

//       <div className="bg-white w-[1200px] h-[800px] p-10 rounded-3xl shadow-2xl relative z-10 backdrop-blur-sm">
//         {/* Header */}
//         <div className="flex items-center">
//           <div className="w-10 h-10 bg-[#FF6B35] rounded-lg flex items-center justify-center">
//             <span className="text-white font-bold text-xl">P</span>
//           </div>
//           <span className="ml-3 text-2xl font-semibold text-gray-800">
//             Pakka
//           </span>
//         </div>

//         <div className="absolute top-4 right-6 text-sm">
//           <span className="text-gray-500">Don't have an account?</span>{" "}
//           <Link
//             to="/register"
//             className="text-orange-500 font-medium hover:underline"
//           >
//             Register Now
//           </Link>
//         </div>

//         {/* Centered Content Section */}
//         <div className="flex justify-center items-center mt-[80px]">
//           <div className="w-[500px]">
//             <div className="flex justify-center mb-4">
//               <img
//                 src={forgotImg}
//                 alt="Forgot Password"
//                 className="w-28 h-28 object-contain"
//               />
//             </div>

//             <h2 className="text-center text-2xl font-bold text-gray-800 mb-2">
//               Forgot your password?
//             </h2>

//             <p className="text-center text-gray-500 text-sm mb-10">
//               Enter your email so that we can send you a password reset link.
//             </p>

//             {message.msg && (
//               <p
//                 className={`text-center py-2 mb-4 rounded-md ${
//                   message.msg_type === "error"
//                     ? "bg-red-100 text-red-600 border border-red-400"
//                     : "bg-green-100 text-green-600 border border-green-400"
//                 }`}
//               >
//                 {message.msg}
//               </p>
//             )}

//             {!emailSent ? (
//               <form onSubmit={handleSubmit} className="space-y-5">
//                 <div>
//                   <label
//                     htmlFor="email"
//                     className="block text-sm font-medium text-gray-700 mb-1"
//                   >
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     id="email"
//                     name="email"
//                     placeholder="Email Address"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     className="w-full mb-6 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-orange-400 outline-none"
//                     required
//                   />
//                 </div>

//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition duration-200 disabled:bg-gray-400 font-semibold"
//                 >
//                   {loading ? "Sending Reset Link..." : "RESET PASSWORD"}
//                 </button>

//                 <div className="text-center text-sm">
//                   <Link
//                     to="/"
//                     className="text-gray-500 hover:underline font-medium"
//                   >
//                     Back to Sign In
//                   </Link>
//                 </div>
//               </form>
//             ) : (
//               <div className="text-center">
//                 <h3 className="text-lg font-semibold text-green-600 mb-2">
//                   Email Sent!
//                 </h3>
//                 <p className="text-gray-600 text-sm mb-4">
//                   We've sent a reset link to{" "}
//                   <span className="font-medium">{email}</span>.
//                   <br /> Please check your inbox or spam folder.
//                 </p>

//                 <button
//                   onClick={() => {
//                     setEmailSent(false);

//                     setEmail("");

//                     setMessage({ msg: "", msg_type: "" });
//                   }}
//                   className="w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
//                 >
//                   Send to Different Email
//                 </button>

//                 <div className="mt-3">
//                   <Link
//                     to="/"
//                     className="text-gray-500 text-sm hover:underline"
//                   >
//                     Back to Login
//                   </Link>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="absolute bottom-8 left-10 right-10 pt-6 border-t border-gray-200 flex justify-between text-xs text-gray-500">
//           <span>Copyright ©2023</span>
//           <Link to="/privacy" className="hover:text-gray-700">
//             Privacy Policy
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ForgotPassword;
 










import React, { useState } from "react";
import { Link } from "react-router-dom";
import { authAPI } from "../utils/api";
import forgotImg from "../assets/forgot.png"; // <-- Add your illustration image here

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState({ msg: "", msg_type: "" });
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ msg: "", msg_type: "" });

    if (!email) {
      setMessage({ msg: "Please enter your email address", msg_type: "error" });
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setMessage({
        msg: "Please enter a valid email address",
        msg_type: "error",
      });
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.forgotPassword(email);
      if (response.data.msg_type === "success") {
        setEmailSent(true);
        setMessage({ msg: response.data.msg, msg_type: "good" });
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.msg ||
        "Failed to send reset email. Please try again.";
      setMessage({ msg: errorMsg, msg_type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-sky-400 to-blue-500 px-4">
      <div className="bg-white rounded-2xl shadow-xl flex flex-col md:flex-row w-full max-w-4xl overflow-hidden">
        {/* Illustration Section */}
        <div className="hidden md:flex w-1/2 items-center justify-center bg-white">
          <img src={forgotImg} alt="Forgot Password" className="w-80 h-80" />
        </div>

        {/* Form Section */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
            Forgot <span className="text-blue-500">Your Password?</span>
          </h2>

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

          {!emailSent ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
                required
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition duration-200 disabled:bg-gray-400 font-semibold"
              >
                {loading ? "Sending Reset Link..." : "RESET PASSWORD"}
              </button>

              <div className="text-center text-sm">
                <Link
                  to="/"
                  className="text-gray-500 hover:underline font-medium"
                >
                  Back to Sign In
                </Link>
              </div>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <h3 className="text-xl font-semibold text-green-600">
                Email Sent!
              </h3>
              <p className="text-gray-700">
                We've sent a password reset link to{" "}
                <span className="font-semibold">{email}</span>.
              </p>
              <p className="text-gray-500 text-sm">
                The link will expire in 15 minutes. Please check your inbox and
                spam folder.
              </p>

              <div className="flex justify-center gap-4 mt-6">
                <button
                  onClick={() => {
                    setEmailSent(false);
                    setEmail("");
                    setMessage({ msg: "", msg_type: "" });
                  }}
                  className="bg-blue-400 hover:bg-blue-500 text-white py-2 px-4 rounded-lg transition"
                >
                  Send to Different Email
                </button>

                <Link
                  to="/"
                  className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition"
                >
                  Back to Login
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;







