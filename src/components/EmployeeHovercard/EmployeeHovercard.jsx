// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { X, Send } from "lucide-react";

// const EmployeeHoverCard = ({ empId, wishType = "profile", onClose }) => {
//   const [employee, setEmployee] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [wishMessage, setWishMessage] = useState("");
//   const [sending, setSending] = useState(false);
//   const [sentOk, setSentOk] = useState(false);
//   const [error, setError] = useState(null);
//   const [isSelfCelebration, setIsSelfCelebration] = useState(false);
//   const [showWishBox, setShowWishBox] = useState(false);

//   const getCurrentUser = () => {
//     try {
//       const u = JSON.parse(localStorage.getItem("user") || "{}");
//       console.log("📦 User from localStorage:", u);
//       return u || {};
//     } catch {
//       return {};
//     }
//   };

//   const checkIfOwnProfile = (employeeId) => {
//     const currentUser = getCurrentUser();
//     const currentUserId =
//       currentUser.Emp_id ||
//       currentUser.emp_id ||
//       currentUser.id ||
//       currentUser.userId ||
//       currentUser.EmpId ||
//       currentUser.empId;

//     console.log("🔍 ID Comparison:", {
//       currentUserId,
//       employeeId,
//       currentUserIdType: typeof currentUserId,
//       employeeIdType: typeof employeeId,
//       stringMatch: String(currentUserId) === String(employeeId),
//       numberMatch: Number(currentUserId) === Number(employeeId),
//       currentUserObject: currentUser,
//     });

//     // Try both string and number comparison
//     const match =
//       String(currentUserId) === String(employeeId) ||
//       Number(currentUserId) === Number(employeeId);

//     console.log("✅ Is own profile?", match);
//     return match;
//   };

//   // Check if it's own profile whenever empId changes
//   useEffect(() => {
//     if (empId) {
//       const isOwn = checkIfOwnProfile(empId);
//       setIsSelfCelebration(isOwn);

//       // Only show wish box if it's NOT own profile AND it's a celebration
//       if (
//         !isOwn &&
//         (wishType === "birthday" ||
//           wishType === "anniversary" ||
//           wishType === "joinee")
//       ) {
//         setShowWishBox(true);
//       } else {
//         setShowWishBox(false);
//       }

//       console.log("🎯 State updated:", {
//         isOwn,
//         wishType,
//         willShowWishBox: !isOwn && wishType !== "profile",
//       });
//     }
//   }, [empId, wishType]);

//   // Confetti effect - only for logged-in user's own celebrations
//   useEffect(() => {
//     console.log("🎉 Confetti check:", { wishType, isSelfCelebration, empId });

//     if (wishType !== "profile" && isSelfCelebration) {
//       console.log("✅ Triggering confetti for own celebration!");
//       setTimeout(() => triggerConfetti(), 100);
//     }
//   }, [wishType, isSelfCelebration]);

//   const triggerConfetti = () => {
//     const colors = [
//       "#9333ea",
//       "#ec4899",
//       "#f59e0b",
//       "#10b981",
//       "#3b82f6",
//       "#ef4444",
//     ];
//     const confettiCount = 80;
//     const container = document.createElement("div");
//     container.style.cssText = `
//       position: fixed;
//       top: 0;
//       left: 0;
//       width: 100vw;
//       height: 100vh;
//       pointer-events: none;
//       z-index: 9999;
//       overflow: hidden;
//     `;
//     document.body.appendChild(container);

//     for (let i = 0; i < confettiCount; i++) {
//       setTimeout(() => {
//         const confetti = document.createElement("div");
//         const size = Math.random() * 8 + 4;
//         const color = colors[Math.floor(Math.random() * colors.length)];
//         const startX = Math.random() * window.innerWidth;
//         const endX = startX + (Math.random() - 0.5) * 200;
//         const duration = Math.random() * 2 + 2;
//         const delay = Math.random() * 0.3;
//         const rotation = Math.random() * 360;
//         const rotationSpeed = Math.random() * 360 + 180;

//         confetti.style.cssText = `
//           position: absolute;
//           width: ${size}px;
//           height: ${size}px;
//           background: ${color};
//           top: -20px;
//           left: ${startX}px;
//           border-radius: ${Math.random() > 0.5 ? "50%" : "2px"};
//           opacity: 1;
//           transform: rotate(${rotation}deg);
//           animation: confettiFall${i} ${duration}s ease-in ${delay}s forwards;
//         `;

//         const keyframes = `
//           @keyframes confettiFall${i} {
//             0% {
//               transform: translateY(0) translateX(0) rotate(${rotation}deg);
//               opacity: 1;
//             }
//             100% {
//               transform: translateY(${window.innerHeight + 50}px) translateX(${
//           endX - startX
//         }px) rotate(${rotation + rotationSpeed}deg);
//               opacity: 0;
//             }
//           }
//         `;

//         const style = document.createElement("style");
//         style.textContent = keyframes;
//         document.head.appendChild(style);

//         container.appendChild(confetti);
//       }, i * 10);
//     }

//     setTimeout(() => {
//       container.remove();
//       const styles = document.querySelectorAll("style");
//       styles.forEach((style) => {
//         if (style.textContent.includes("confettiFall")) {
//           style.remove();
//         }
//       });
//     }, 5000);
//   };

//   useEffect(() => {
//     if (!empId) return;
//     let cancelled = false;

//     const fetchEmployee = async () => {
//       setLoading(true);
//       setError(null);
//       try {
//         const res = await axios.get(
//           `http://localhost:5550/api/Add_Employee/employee-details/${empId}`
//         );
//         if (!cancelled) {
//           console.log("👤 Fetched employee:", res.data);
//           setEmployee(res.data || {});
//         }
//       } catch (err) {
//         console.error("Failed to fetch employee", err);
//         if (!cancelled) setError("Could not load profile.");
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     };

//     fetchEmployee();
//     return () => (cancelled = true);
//   }, [empId]);

//   const handleSend = async () => {
//     const cur = getCurrentUser();
//     const wishing_employee_id =
//       cur.Emp_id ||
//       cur.emp_id ||
//       cur.id ||
//       cur.userId ||
//       cur.EmpId ||
//       cur.empId;
//     const sender_name =
//       cur.Display_name ||
//       cur.display_name ||
//       cur.name ||
//       cur.emp_name ||
//       `${cur.First_name || ""} ${cur.Last_name || ""}`.trim() ||
//       "Someone";

//     if (!wishing_employee_id) {
//       setError("Your account id is not in localStorage. Please login again.");
//       return;
//     }

//     if (!wishMessage.trim()) {
//       setError("Please type a message before sending.");
//       return;
//     }

//     setSending(true);
//     setError(null);

//     try {
//       const payload = {
//         wished_employee_id: empId,
//         wishing_employee_id,
//         sender_name,
//         wish_message: wishMessage,
//         wish_type: wishType || "birthday",
//       };

//       console.log("📤 Sending wish with payload:", payload);

//       const response = await axios.post(
//         "http://localhost:5550/api/wishes/send",
//         payload
//       );

//       console.log("✅ Wish sent successfully:", response.data);

//       setSentOk(true);
//       setWishMessage("");

//       setTimeout(() => {
//         if (onClose) onClose();
//       }, 1500);
//     } catch (err) {
//       console.error("❌ Send wish error:", err.response?.data || err);
//       setError(
//         err.response?.data?.error || "Send failed. Check server or network."
//       );
//     } finally {
//       setSending(false);
//     }
//   };

//   const initialsFromName = (name = "") => {
//     if (!name) return "";
//     return name
//       .split(" ")
//       .map((p) => p[0])
//       .slice(0, 2)
//       .join("")
//       .toUpperCase();
//   };

//   const getWishPlaceholder = () => {
//     switch (wishType) {
//       case "birthday":
//         return `Type your birthday wish for ${
//           employee?.emp_name || employee?.name || "them"
//         }...`;
//       case "anniversary":
//         return `Congratulate ${
//           employee?.emp_name || employee?.name || "them"
//         } on their work anniversary...`;
//       case "joinee":
//         return `Welcome ${
//           employee?.emp_name || employee?.name || "them"
//         } to the team...`;
//       default:
//         return `Write your message...`;
//     }
//   };

//   const getQuickWishText = () => {
//     const name = employee?.emp_name || employee?.name || "there";
//     switch (wishType) {
//       case "birthday":
//         return `Happy Birthday ${name}! 🎉 Wishing you a wonderful year ahead filled with success and happiness.`;
//       case "anniversary":
//         return `Congratulations on your work anniversary ${name}! 🎊 Thank you for your dedication and contributions.`;
//       case "joinee":
//         return `Welcome to the team ${name}! 🎉 We're excited to have you with us. Wishing you all the best!`;
//       default:
//         return `Best wishes ${name}! 🎉`;
//     }
//   };

//   const getSelfCelebrationMessage = () => {
//     switch (wishType) {
//       case "birthday":
//         return "🎂 Today is your birthday!";
//       case "anniversary":
//         return "🎉 Today is your work anniversary!";
//       case "joinee":
//         return "🎊 Welcome to the team!";
//       default:
//         return "";
//     }
//   };

//   console.log("💡 Render state:", {
//     isSelfCelebration,
//     wishType,
//     showWishBox,
//     empId,
//     willShowWishSection: !isSelfCelebration && wishType !== "profile",
//   });

//   return (
//     <div
//       className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
//       onMouseDown={(e) => {
//         if (e.target === e.currentTarget) onClose && onClose();
//       }}
//     >
//       <div className="bg-white rounded-lg shadow-lg w-[420px] max-w-[95%] p-4 relative">
//         <button
//           className="absolute top-3 right-3 text-gray-600 hover:text-gray-900"
//           onClick={() => onClose && onClose()}
//           aria-label="Close profile"
//         >
//           <X size={18} />
//         </button>

//         {loading ? (
//           <div className="py-10 text-center">Loading...</div>
//         ) : error && !employee ? (
//           <div className="py-6 text-center text-red-600">{error}</div>
//         ) : !employee ? (
//           <div className="py-6 text-center">No profile data</div>
//         ) : (
//           <>
//             {/* Self Celebration Banner - Only show for own celebrations */}
//             {isSelfCelebration && wishType !== "profile" && (
//               <div className="mb-4 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg text-center border-2 border-purple-200 shadow-md">
//                 <div className="text-5xl mb-2 animate-bounce">
//                   {wishType === "birthday" && "🎂"}
//                   {wishType === "anniversary" && "🎉"}
//                   {wishType === "joinee" && "🎊"}
//                 </div>
//                 <p className="text-2xl font-bold text-purple-800 mb-1">
//                   {getSelfCelebrationMessage()}
//                 </p>
//                 <p className="text-sm text-purple-600 font-medium">
//                   Enjoy your special day! 🎊
//                 </p>
//               </div>
//             )}

//             <div className="flex items-center space-x-4">
//               {employee.imageUrl || employee.profile_pic || employee.photo ? (
//                 <img
//                   src={
//                     employee.imageUrl || employee.profile_pic || employee.photo
//                   }
//                   alt={employee.emp_name || employee.name}
//                   className="w-20 h-20 rounded-full object-cover"
//                 />
//               ) : (
//                 <div className="w-20 h-20 rounded-full bg-indigo-500 flex items-center justify-center text-white text-2xl font-semibold">
//                   {initialsFromName(
//                     employee.emp_name || employee.name || employee.Display_name
//                   )}
//                 </div>
//               )}
//               <div>
//                 <h3 className="text-lg font-semibold">
//                   {employee.emp_name || employee.name || employee.Display_name}
//                 </h3>
//                 <p className="text-sm text-gray-600">
//                   {employee.designation ||
//                     employee.role ||
//                     employee.job_title ||
//                     ""}
//                 </p>
//               </div>
//             </div>

//             <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-gray-700">
//               <div>
//                 <div className="text-xs text-gray-400">Email</div>
//                 <div className="truncate">
//                   {employee.email || employee.work_email || "-"}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-xs text-gray-400">Phone</div>
//                 <div className="truncate">
//                   {employee.phone || employee.mobile || "-"}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-xs text-gray-400">Location</div>
//                 <div className="truncate">
//                   {employee.location || employee.city || "-"}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-xs text-gray-400">Joined</div>
//                 <div className="truncate">
//                   {employee.doj || employee.join_date || "-"}
//                 </div>
//               </div>
//             </div>

//             {/* Only show wish sending option if NOT own profile AND it's a celebration */}
//             {!isSelfCelebration && wishType !== "profile" && (
//               <div className="mt-4">
//                 {showWishBox ? (
//                   <>
//                     <label className="text-sm block mb-1 text-gray-600 font-medium">
//                       Write a wish
//                     </label>
//                     <textarea
//                       value={wishMessage}
//                       onChange={(e) => setWishMessage(e.target.value)}
//                       rows={4}
//                       className="w-full border rounded-md p-2 text-sm resize-y focus:ring-2 focus:ring-purple-400 focus:border-purple-400"
//                       placeholder={getWishPlaceholder()}
//                     />
//                     {error && (
//                       <div className="text-xs text-red-600 mt-1">{error}</div>
//                     )}
//                     <div className="flex items-center justify-between mt-3">
//                       <button
//                         type="button"
//                         className="text-sm text-purple-600 hover:text-purple-700 underline"
//                         onClick={() => setWishMessage(getQuickWishText())}
//                       >
//                         Use quick wish
//                       </button>
//                       <div className="flex items-center space-x-2">
//                         {sentOk && (
//                           <div className="text-sm text-green-600 mr-2 font-medium">
//                             Sent ✓
//                           </div>
//                         )}
//                         <button
//                           onClick={handleSend}
//                           disabled={sending || !wishMessage.trim()}
//                           className="bg-purple-600 text-white px-4 py-2 rounded-md disabled:opacity-60 hover:bg-purple-700 transition flex items-center gap-2"
//                         >
//                           <Send size={16} />
//                           {sending ? "Sending..." : "Send"}
//                         </button>
//                       </div>
//                     </div>
//                   </>
//                 ) : (
//                   <div className="flex items-center justify-between">
//                     <button
//                       onClick={() => setShowWishBox(true)}
//                       className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition"
//                     >
//                       Send Wish
//                     </button>
//                   </div>
//                 )}
//               </div>
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// export default EmployeeHoverCard;


import React, { useEffect, useState } from "react";
import axios from "axios";
import { X, Send } from "lucide-react";

const EmployeeHoverCard = ({ empId, wishType = "profile", onClose }) => {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(false);
  const [wishMessage, setWishMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [error, setError] = useState(null);
  const [isSelfCelebration, setIsSelfCelebration] = useState(false);
  const [showWishBox, setShowWishBox] = useState(false);

  const getCurrentUser = () => {
    try {
      // Try both "user" and "authUser" keys
      let u = JSON.parse(localStorage.getItem("user") || "{}");

      // If user is empty, try authUser
      if (!u || Object.keys(u).length === 0) {
        u = JSON.parse(localStorage.getItem("authUser") || "{}");
      }

      console.log("📦 User from localStorage:", {
        user: u,
        hasEmpId: !!(u.Emp_id || u.emp_id || u.id),
        availableKeys: Object.keys(u),
      });

      return u || {};
    } catch (error) {
      console.error("Error getting current user:", error);
      return {};
    }
  };
  // Debug helper - logs localStorage user data on mount
  useEffect(() => {
    const user = getCurrentUser();
    console.log("🔐 Current logged-in user:", {
      user,
      possibleIds: {
        Emp_id: user.Emp_id,
        emp_id: user.emp_id,
        id: user.id,
        userId: user.userId,
        EmpId: user.EmpId,
        empId: user.empId,
      },
    });
  }, []);

  const checkIfOwnProfile = (employeeId) => {
    const currentUser = getCurrentUser();

    // Get current user ID - check all possible field names
    const currentUserId =
      currentUser.Emp_id ||
      currentUser.emp_id ||
      currentUser.id ||
      currentUser.userId ||
      currentUser.EmpId ||
      currentUser.empId;

    console.log("🔍 Detailed ID Comparison:", {
      currentUserId,
      employeeId,
      currentUserIdType: typeof currentUserId,
      employeeIdType: typeof employeeId,
      currentUserIdString: String(currentUserId).trim(),
      employeeIdString: String(employeeId).trim(),
      currentUserObject: currentUser,
      allUserFields: Object.keys(currentUser),
    });

    // Ensure both values exist before comparison
    if (!currentUserId || !employeeId) {
      console.log(
        "⚠️ Missing ID - currentUserId:",
        currentUserId,
        "employeeId:",
        employeeId
      );
      return false;
    }

    // Normalize both IDs to strings and trim whitespace
    const normalizedCurrentId = String(currentUserId).trim().toLowerCase();
    const normalizedEmployeeId = String(employeeId).trim().toLowerCase();

    // Multiple comparison strategies
    const stringMatch = normalizedCurrentId === normalizedEmployeeId;
    const numberMatch = Number(currentUserId) === Number(employeeId);
    const exactMatch = currentUserId === employeeId;

    const isMatch = stringMatch || numberMatch || exactMatch;

    console.log("✅ Comparison Results:", {
      normalizedCurrentId,
      normalizedEmployeeId,
      stringMatch,
      numberMatch,
      exactMatch,
      finalResult: isMatch,
    });

    return isMatch;
  };
  // Check if it's own profile whenever empId changes
  useEffect(() => {
    if (empId) {
      const isOwn = checkIfOwnProfile(empId);
      setIsSelfCelebration(isOwn);

      console.log("🎯 Checking ownership:", {
        empId,
        wishType,
        isOwn,
        isCelebration: wishType !== "profile",
        currentUser: getCurrentUser(),
      });

      // CRITICAL: Only show wish box if it's NOT own profile AND it's a celebration
      const isCelebration =
        wishType === "birthday" ||
        wishType === "anniversary" ||
        wishType === "joinee";

      const shouldShowWishBox = !isOwn && isCelebration;

      setShowWishBox(shouldShowWishBox);

      console.log("🎯 Final State:", {
        isOwn,
        wishType,
        isCelebration,
        shouldShowWishBox,
        willShowSelfBanner: isOwn && isCelebration,
        willShowWishBox: shouldShowWishBox,
      });
    }
  }, [empId, wishType]);

  // Confetti effect - only for logged-in user's own celebrations
  useEffect(() => {
    console.log("🎉 Confetti check:", { wishType, isSelfCelebration, empId });

    if (wishType !== "profile" && isSelfCelebration) {
      console.log("✅ Triggering confetti for own celebration!");
      setTimeout(() => triggerConfetti(), 100);
    }
  }, [wishType, isSelfCelebration]);

  const triggerConfetti = () => {
    const colors = [
      "#9333ea",
      "#ec4899",
      "#f59e0b",
      "#10b981",
      "#3b82f6",
      "#ef4444",
    ];
    const confettiCount = 80;
    const container = document.createElement("div");
    container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 9999;
      overflow: hidden;
    `;
    document.body.appendChild(container);

    for (let i = 0; i < confettiCount; i++) {
      setTimeout(() => {
        const confetti = document.createElement("div");
        const size = Math.random() * 8 + 4;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const startX = Math.random() * window.innerWidth;
        const endX = startX + (Math.random() - 0.5) * 200;
        const duration = Math.random() * 2 + 2;
        const delay = Math.random() * 0.3;
        const rotation = Math.random() * 360;
        const rotationSpeed = Math.random() * 360 + 180;

        confetti.style.cssText = `
          position: absolute;
          width: ${size}px;
          height: ${size}px;
          background: ${color};
          top: -20px;
          left: ${startX}px;
          border-radius: ${Math.random() > 0.5 ? "50%" : "2px"};
          opacity: 1;
          transform: rotate(${rotation}deg);
          animation: confettiFall${i} ${duration}s ease-in ${delay}s forwards;
        `;

        const keyframes = `
          @keyframes confettiFall${i} {
            0% {
              transform: translateY(0) translateX(0) rotate(${rotation}deg);
              opacity: 1;
            }
            100% {
              transform: translateY(${window.innerHeight + 50}px) translateX(${
          endX - startX
        }px) rotate(${rotation + rotationSpeed}deg);
              opacity: 0;
            }
          }
        `;

        const style = document.createElement("style");
        style.textContent = keyframes;
        document.head.appendChild(style);

        container.appendChild(confetti);
      }, i * 10);
    }

    setTimeout(() => {
      container.remove();
      const styles = document.querySelectorAll("style");
      styles.forEach((style) => {
        if (style.textContent.includes("confettiFall")) {
          style.remove();
        }
      });
    }, 5000);
  };

  useEffect(() => {
    if (!empId) return;
    let cancelled = false;

    const fetchEmployee = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(
          `http://localhost:5550/api/Add_Employee/employee-details/${empId}`
        );
        if (!cancelled) {
          console.log("👤 Fetched employee:", res.data);
          setEmployee(res.data || {});
        }
      } catch (err) {
        console.error("Failed to fetch employee", err);
        if (!cancelled) setError("Could not load profile.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchEmployee();
    return () => (cancelled = true);
  }, [empId]);

  const handleSend = async () => {
    const cur = getCurrentUser();
    const wishing_employee_id =
      cur.Emp_id ||
      cur.emp_id ||
      cur.id ||
      cur.userId ||
      cur.EmpId ||
      cur.empId;
    const sender_name =
      cur.Display_name ||
      cur.display_name ||
      cur.name ||
      cur.emp_name ||
      `${cur.First_name || ""} ${cur.Last_name || ""}`.trim() ||
      "Someone";

    if (!wishing_employee_id) {
      setError("Your account id is not in localStorage. Please login again.");
      return;
    }

    if (!wishMessage.trim()) {
      setError("Please type a message before sending.");
      return;
    }

    setSending(true);
    setError(null);

    try {
      const payload = {
        wished_employee_id: empId,
        wishing_employee_id,
        sender_name,
        wish_message: wishMessage,
        wish_type: wishType || "birthday",
      };

      console.log("📤 Sending wish with payload:", payload);

      const response = await axios.post(
        "http://localhost:5550/api/wishes/send",
        payload
      );

      console.log("✅ Wish sent successfully:", response.data);

      setSentOk(true);
      setWishMessage("");

      setTimeout(() => {
        if (onClose) onClose();
      }, 1500);
    } catch (err) {
      console.error("❌ Send wish error:", err.response?.data || err);
      setError(
        err.response?.data?.error || "Send failed. Check server or network."
      );
    } finally {
      setSending(false);
    }
  };

  const initialsFromName = (name = "") => {
    if (!name) return "";
    return name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const getWishPlaceholder = () => {
    switch (wishType) {
      case "birthday":
        return `Type your birthday wish for ${
          employee?.emp_name || employee?.name || "them"
        }...`;
      case "anniversary":
        return `Congratulate ${
          employee?.emp_name || employee?.name || "them"
        } on their work anniversary...`;
      case "joinee":
        return `Welcome ${
          employee?.emp_name || employee?.name || "them"
        } to the team...`;
      default:
        return `Write your message...`;
    }
  };

  const getQuickWishText = () => {
    const name = employee?.emp_name || employee?.name || "there";
    switch (wishType) {
      case "birthday":
        return `Happy Birthday ${name}! 🎉 Wishing you a wonderful year ahead filled with success and happiness.`;
      case "anniversary":
        return `Congratulations on your work anniversary ${name}! 🎊 Thank you for your dedication and contributions.`;
      case "joinee":
        return `Welcome to the team ${name}! 🎉 We're excited to have you with us. Wishing you all the best!`;
      default:
        return `Best wishes ${name}! 🎉`;
    }
  };

  const getSelfCelebrationMessage = () => {
    switch (wishType) {
      case "birthday":
        return "🎂 Today is your birthday!";
      case "anniversary":
        return "🎉 Today is your work anniversary!";
      case "joinee":
        return "🎊 Welcome to the team!";
      default:
        return "";
    }
  };

 console.log("💡 Render state:", {
   isSelfCelebration,
   wishType,
   showWishBox,
   empId,
   willShowWishSection: !isSelfCelebration && wishType !== "profile",
   willShowSelfBanner: isSelfCelebration && wishType !== "profile",
 });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose && onClose();
      }}
    >
      <div className="bg-white rounded-lg shadow-lg w-[420px] max-w-[95%] p-4 relative">
        <button
          className="absolute top-3 right-3 text-gray-600 hover:text-gray-900"
          onClick={() => onClose && onClose()}
          aria-label="Close profile"
        >
          <X size={18} />
        </button>

        {loading ? (
          <div className="py-10 text-center">Loading...</div>
        ) : error && !employee ? (
          <div className="py-6 text-center text-red-600">{error}</div>
        ) : !employee ? (
          <div className="py-6 text-center">No profile data</div>
        ) : (
          <>
            {/* Self Celebration Banner - Only show for own celebrations */}
            {isSelfCelebration && wishType !== "profile" && (
              <div className="mb-4 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg text-center border-2 border-purple-200 shadow-md">
                <div className="text-5xl mb-2 animate-bounce">
                  {wishType === "birthday" && "🎂"}
                  {wishType === "anniversary" && "🎉"}
                  {wishType === "joinee" && "🎊"}
                </div>
                <p className="text-2xl font-bold text-purple-800 mb-1">
                  {getSelfCelebrationMessage()}
                </p>
                <p className="text-sm text-purple-600 font-medium">
                  Enjoy your special day! 🎊
                </p>
              </div>
            )}

            <div className="flex items-center space-x-4">
              {employee.imageUrl || employee.profile_pic || employee.photo ? (
                <img
                  src={
                    employee.imageUrl || employee.profile_pic || employee.photo
                  }
                  alt={employee.emp_name || employee.name}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-indigo-500 flex items-center justify-center text-white text-2xl font-semibold">
                  {initialsFromName(
                    employee.emp_name || employee.name || employee.Display_name
                  )}
                </div>
              )}
              <div>
                <h3 className="text-lg font-semibold">
                  {employee.emp_name || employee.name || employee.Display_name}
                </h3>
                <p className="text-sm text-gray-600">
                  {employee.designation ||
                    employee.role ||
                    employee.job_title ||
                    ""}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-gray-700">
              <div>
                <div className="text-xs text-gray-400">Email</div>
                <div className="truncate">
                  {employee.email || employee.work_email || "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-400">Phone</div>
                <div className="truncate">
                  {employee.phone || employee.mobile || "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-400">Location</div>
                <div className="truncate">
                  {employee.location || employee.city || "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-400">Joined</div>
                <div className="truncate">
                  {employee.doj || employee.join_date || "-"}
                </div>
              </div>
            </div>

            {/* Only show wish section if it's a celebration AND not your own */}
            {wishType !== "profile" && !isSelfCelebration && (
              <div className="mt-4">
                {showWishBox ? (
                  <>
                    <label className="text-sm block mb-1 text-gray-600 font-medium">
                      Write a wish
                    </label>
                    <textarea
                      value={wishMessage}
                      onChange={(e) => setWishMessage(e.target.value)}
                      rows={4}
                      className="w-full border rounded-md p-2 text-sm resize-y focus:ring-2 focus:ring-purple-400 focus:border-purple-400"
                      placeholder={getWishPlaceholder()}
                    />
                    {error && (
                      <div className="text-xs text-red-600 mt-1">{error}</div>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <button
                        type="button"
                        className="text-sm text-purple-600 hover:text-purple-700 underline"
                        onClick={() => setWishMessage(getQuickWishText())}
                      >
                        Use quick wish
                      </button>
                      <div className="flex items-center space-x-2">
                        {sentOk && (
                          <div className="text-sm text-green-600 mr-2 font-medium">
                            Sent ✓
                          </div>
                        )}
                        <button
                          onClick={handleSend}
                          disabled={sending || !wishMessage.trim()}
                          className="bg-purple-600 text-white px-4 py-2 rounded-md disabled:opacity-60 hover:bg-purple-700 transition flex items-center gap-2"
                        >
                          <Send size={16} />
                          {sending ? "Sending..." : "Send"}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setShowWishBox(true)}
                      className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition"
                    >
                      Send Wish
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EmployeeHoverCard;