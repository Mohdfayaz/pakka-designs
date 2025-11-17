// import React, { useState, useEffect } from 'react';
// import { Link, useNavigate, useParams } from 'react-router-dom';
// import { authAPI } from '../utils/api';

// const ResetPassword = () => { 
//   const [formData, setFormData] = useState({
//     password: '',
//     confirm_password: ''
//   });
//   const [message, setMessage] = useState({ msg: '', msg_type: '' });
//   const [loading, setLoading] = useState(false);
//   const [validToken, setValidToken] = useState(false);
//   const [checkingToken, setCheckingToken] = useState(true);
//   const navigate = useNavigate();
//   const { token } = useParams();

//   useEffect(() => {
//     checkTokenValidity();
//   }, [token]);

//   const checkTokenValidity = async () => {
//     try {
//       const response = await authAPI.showResetForm(token);
//       if (response.data.msg_type === 'success') {
//         setValidToken(true);
//       }
//     } catch (error) {
//       setMessage({
//         msg: error.response?.data?.msg || 'Invalid or expired reset link',
//         msg_type: 'error'
//       });
//       setValidToken(false);
//     } finally {
//       setCheckingToken(false);
//     }
//   };

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage({ msg: '', msg_type: '' });

//     if (formData.password !== formData.confirm_password) {
//       setMessage({ msg: 'Passwords do not match', msg_type: 'error' });
//       setLoading(false);
//       return;
//     }

//     try {
//       const response = await authAPI.resetPassword(token, formData);
      
//       if (response.data.msg_type === 'success') {
//         setMessage({ msg: response.data.msg, msg_type: 'good' });
//         setTimeout(() => {
//           navigate('/login');
//         }, 3000);
//       }
//     } catch (error) {
//       const errorMsg = error.response?.data?.msg || 'Password reset failed';
//       const errorType = error.response?.data?.msg_type || 'error';
//       setMessage({ msg: errorMsg, msg_type: errorType });
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (checkingToken) {
//     return (
//       <div className="container">
//         <div className="text">Validating Reset Link...</div>
//         <div style={{ textAlign: 'center', padding: '20px' }}>
//           <p>Please wait while we validate your reset link...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!validToken) {
//     return (
//       <div className="container">
//         <div className="text">Invalid Reset Link</div>
//         {message.msg && (
//           <p className={message.msg_type}>{message.msg}</p>
//         )}
//         <div style={{ textAlign: 'center', padding: '20px' }}>
//           <p>This password reset link is invalid or has expired.</p>
//           <div style={{ marginTop: '20px' }}>
//             <Link 
//               to="/forgot" 
//               style={{
//                 background: '#04AA6D',
//                 color: 'white',
//                 border: 'none',
//                 padding: '10px 20px',
//                 borderRadius: '6px',
//                 textDecoration: 'none',
//                 display: 'inline-block',
//                 marginRight: '10px'
//               }}
//             >
//               Request New Reset Link
//             </Link>
//             <Link 
//               to="/login" 
//               style={{
//                 background: '#C0C9EE',
//                 color: 'white',
//                 border: 'none',
//                 padding: '10px 20px',
//                 borderRadius: '6px',
//                 textDecoration: 'none',
//                 display: 'inline-block'
//               }}
//             >
//               Back to Login
//             </Link>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="container">
//       <div className="text">Reset Password</div>
//       {message.msg && (
//         <p className={message.msg_type}>{message.msg}</p>
//       )}
//       <form onSubmit={handleSubmit}>
//         <div className="data">
//           <label htmlFor="password">New Password:</label>
//           <input
//             type="password"
//             id="password"
//             name="password"
//             value={formData.password}
//             onChange={handleChange}
//             minLength="6"
//             required
//           />
//         </div>

//         <div className="data">
//           <label htmlFor="confirm_password">Confirm New Password:</label>
//           <input
//             type="password"
//             id="confirm_password"
//             name="confirm_password"
//             value={formData.confirm_password}
//             onChange={handleChange}
//             minLength="6"
//             required
//           />
//         </div>

//         <div className="btn">
//           <button type="submit" disabled={loading}>
//             {loading ? 'Updating Password...' : 'Update Password'}
//           </button>
//         </div>

//         <div className="signup-link">
//           Remember your password? <Link to="/login">Login here</Link>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default ResetPassword;






// import React, { useState, useEffect } from "react";
// import { Link, useNavigate, useParams } from "react-router-dom";
// import { authAPI } from "../utils/api";

// const ResetPassword = () => {
//   const [formData, setFormData] = useState({
//     password: "",
//     confirm_password: "",
//   });
//   const [message, setMessage] = useState({ msg: "", msg_type: "" });
//   const [loading, setLoading] = useState(false);
//   const [validToken, setValidToken] = useState(false);
//   const [checkingToken, setCheckingToken] = useState(true);
//   const navigate = useNavigate();
//   const { token } = useParams();

//   useEffect(() => {
//     checkTokenValidity();
//   }, [token]);

//   const checkTokenValidity = async () => {
//     try {
//       const response = await authAPI.showResetForm(token);
//       if (response.data.msg_type === "success") {
//         setValidToken(true);
//       }
//     } catch (error) {
//       setMessage({
//         msg: error.response?.data?.msg || "Invalid or expired reset link",
//         msg_type: "error",
//       });
//       setValidToken(false);
//     } finally {
//       setCheckingToken(false);
//     }
//   };

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage({ msg: "", msg_type: "" });

//     if (formData.password !== formData.confirm_password) {
//       setMessage({ msg: "Passwords do not match", msg_type: "error" });
//       setLoading(false);
//       return;
//     }

//     try {
//       const response = await authAPI.resetPassword(token, formData);

//       if (response.data.msg_type === "success") {
//         setMessage({ msg: response.data.msg, msg_type: "good" });
//         setTimeout(() => {
//           navigate("/");
//         }, 3000);
//       }
//     } catch (error) {
//       const errorMsg =
//         error.response?.data?.msg || "Password reset failed";
//       const errorType = error.response?.data?.msg_type || "error";
//       setMessage({ msg: errorMsg, msg_type: errorType });
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ⏳ Checking token validity
//   if (checkingToken) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-indigo-100">
//         <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
//           <h2 className="text-xl font-semibold text-gray-700 mb-2">
//             Validating Reset Link...
//           </h2>
//           <p className="text-gray-500">Please wait while we validate your reset link...</p>
//         </div>
//       </div>
//     );
//   }

//   // ❌ Invalid token
//   if (!validToken) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-red-50">
//         <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
//           <h2 className="text-2xl font-bold text-red-600 mb-4">
//             Invalid Reset Link
//           </h2>
//           {message.msg && (
//             <p className="mb-4 text-red-500 font-medium">{message.msg}</p>
//           )}
//           <p className="text-gray-600 mb-6">
//             This password reset link is invalid or has expired.
//           </p>
//           <div className="flex justify-center gap-4">
//             <Link
//               to="/forgotpassword"
//               className="bg-indigo-500 hover:bg-indigo-600 text-white py-2 px-4 rounded-lg transition"
//             >
//               Request New Reset Link
//             </Link>
//             <Link
//               to="/"
//               className="bg-gray-400 hover:bg-gray-500 text-white py-2 px-4 rounded-lg transition"
//             >
//               Back to Login
//             </Link>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // ✅ Valid token (reset form)
//   return (
//     <div className="flex items-center justify-center min-h-screen bg-indigo-100 px-4">
//       <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8">
//         <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
//           Reset Password
//         </h2>

//         {message.msg && (
//           <p
//             className={`text-center font-semibold py-2 px-3 rounded-md mb-4 ${
//               message.msg_type === "error"
//                 ? "bg-red-100 text-red-600 border border-red-400"
//                 : "bg-green-100 text-green-600 border border-green-400"
//             }`}
//           >
//             {message.msg}
//           </p>
//         )}

//         <form onSubmit={handleSubmit} className="space-y-5">
//           <div>
//             <label
//               htmlFor="password"
//               className="block text-sm font-medium text-gray-700 mb-2"
//             >
//               New Password
//             </label>
//             <input
//               type="password"
//               id="password"
//               name="password"
//               minLength="6"
//               required
//               value={formData.password}
//               onChange={handleChange}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
//             />
//           </div>

//           <div>
//             <label
//               htmlFor="confirm_password"
//               className="block text-sm font-medium text-gray-700 mb-2"
//             >
//               Confirm New Password
//             </label>
//             <input
//               type="password"
//               id="confirm_password"
//               name="confirm_password"
//               minLength="6"
//               required
//               value={formData.confirm_password}
//               onChange={handleChange}
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
//             />
//           </div>

//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full py-2 px-4 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition duration-200 disabled:bg-gray-400"
//           >
//             {loading ? "Updating Password..." : "Update Password"}
//           </button>

//           <div className="text-center text-sm mt-3">
//             Remember your password?{" "}
//             <Link
//               to="/"
//               className="text-indigo-500 hover:underline font-medium"
//             >
//               Login here
//             </Link>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default ResetPassword;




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
      const errorMsg =
        error.response?.data?.msg || "Password reset failed";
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
          <p className="text-gray-500">Please wait while we validate your reset link...</p>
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
            <h2 className="text-2xl font-bold text-gray-800">Reset Your Password</h2>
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
