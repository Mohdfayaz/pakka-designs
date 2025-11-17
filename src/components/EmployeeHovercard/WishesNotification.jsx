// File: src/components/EmployeeHovercard/WishesNotification.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { X, Heart, MessageSquare, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { showErrorToast, showSuccessToast } from "../../utils/toastNotifications";

/** =========================
 *  Helpers
 *  ========================= */
const api = axios.create({
  baseURL: "http://localhost:5550",
  timeout: 15000,
});

const safeArray = (v) => (Array.isArray(v) ? v : []);
const safeNumber = (v) => (typeof v === "number" ? v : Number(v || 0));

/** Normalize anything the backend sends into a single shape our UI expects */
function normalizeWish(n) {
  if (!n) return null;

  // Wishes might arrive nested inside a "data" or as raw rows
  const row = n.data ? n.data : n;

  return {
    // wish primary id
    id:
      row.id ||
      row.wish_id ||
      row.notification_id || // last resort
      `${row.wished_employee_id || ""}-${row.created_at || ""}`,

    notification_id: row.notification_id ?? null,
    wish_message: row.wish_message || row.message || "",
    sender_name: row.sender_name || row.from_name || "Anonymous",
    wish_type: row.wish_type || "generic",
    created_at: row.created_at || row.createdAt || new Date().toISOString(),

    // actors
    wishing_employee_id:
      row.wishing_employee_id || row.from_emp_id || row.emp_id || null,
    wished_employee_id: row.wished_employee_id || row.to_emp_id || null,

    // engagement
    likes: safeNumber(row.likes),
    replies: safeArray(row.replies).map((r, i) => ({
      id: r.id || `${row.id || row.wish_id}-r-${i}`,
      from_emp_id: r.from_emp_id || r.emp_id || null,
      from_name: r.from_name || "Someone",
      reply_message: r.reply_message || r.message || "",
      created_at: r.created_at || r.createdAt || new Date().toISOString(),
    })),

    // misc
    is_read: !!row.is_read,
  };
}

const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const wishIcon = (t) =>
  t === "birthday" ? "🎂" : t === "anniversary" ? "🎉" : t === "joinee" ? "👋" : "💌";

const wishGradient = (t) =>
  t === "birthday"
    ? "from-pink-500/20 via-purple-500/20 to-indigo-500/20"
    : t === "anniversary"
    ? "from-yellow-500/20 via-orange-500/20 to-red-500/20"
    : t === "joinee"
    ? "from-blue-500/20 via-cyan-500/20 to-teal-500/20"
    : "from-purple-500/20 via-pink-500/20 to-rose-500/20";

/** =========================
 *  Component
 *  ========================= */
const WishesNotification = ({ onClose }) => {
  const { user } = useAuth();

  // state
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeCommentBox, setActiveCommentBox] = useState(null);
  const [commentText, setCommentText] = useState("");

  const employeeId = useMemo(
    () =>
      user?.Emp_id ||
      user?.emp_id ||
      user?.id ||
      user?.userId ||
      user?.EmpId ||
      user?.empId,
    [user]
  );

  const pollRef = useRef(null);

  /** -------- Fetch wishes (with shape-agnostic mapping) -------- */
  const loadWishes = async () => {
    if (!employeeId) {
      setError("Could not identify the current user to fetch wishes.");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);

      // API may return:
      // - [ ...wishes ]
      // - { data: [ ...wishes ] }
      // - { success:true, data:[ ...wishes ] }
      const res = await api.get(`/api/my-wishes/${employeeId}`);
      const payload = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
        ? res.data.data
        : [];

      const mapped = payload
        .map(normalizeWish)
        .filter(Boolean)
        // newest first
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      setWishes(mapped);
    } catch (err) {
      console.error("❌ Failed to fetch wishes:", err);
      setError("Could not load your wishes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishes();

    // gentle polling so received wishes appear without reloads
    pollRef.current = setInterval(loadWishes, 20_000);
    return () => clearInterval(pollRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId]);

  /** -------- Like (optimistic) -------- */
  const handleLike = async (wishId) => {
    if (!employeeId) {
      showErrorToast("Could not identify user");
      return;
    }
    // optimistic + clamp to >= 0
    setWishes((ws) =>
      ws.map((w) => (w.id === wishId ? { ...w, likes: Math.max(0, w.likes + 1) } : w))
    );

    try {
      const res = await api.post(`/api/wishes/${wishId}/like`, {
        emp_id: employeeId,
        liker_name: user?.name || user?.Display_name || "Someone",
      });
      const confirmedLikes = safeNumber(res?.data?.likes);
      setWishes((ws) => ws.map((w) => (w.id === wishId ? { ...w, likes: confirmedLikes } : w)));
      showSuccessToast("Liked! ❤️");
    } catch (err) {
      // rollback
      setWishes((ws) =>
        ws.map((w) => (w.id === wishId ? { ...w, likes: Math.max(0, w.likes - 1) } : w))
      );
      console.error("❌ Failed to like the wish:", err);
      showErrorToast("Failed to like the wish.");
    }
  };

  /** -------- Comment (optimistic) -------- */
  const handlePostComment = async (wishId) => {
    const text = commentText.trim();
    if (!text) {
      showErrorToast("Please enter a comment");
      return;
    }
    if (!employeeId) {
      showErrorToast("Could not identify user");
      return;
    }

    const tempReply = {
      id: `temp-${Date.now()}`,
      from_emp_id: employeeId,
      from_name: user?.name || user?.Display_name || "Anonymous",
      reply_message: text,
      created_at: new Date().toISOString(),
    };

    // optimistic add
    setWishes((ws) =>
      ws.map((w) => (w.id === wishId ? { ...w, replies: [...(w.replies || []), tempReply] } : w))
    );

    setCommentText("");
    setActiveCommentBox(null);

    try {
      const res = await api.post(`/api/wishes/${wishId}/reply`, {
        from_emp_id: employeeId,
        from_name: tempReply.from_name,
        reply_message: text,
      });

      // If backend returns the saved reply, replace temp; else just refresh the list
      const saved =
        res?.data?.data && typeof res.data.data === "object"
          ? {
              id: res.data.data.id || tempReply.id,
              from_emp_id: res.data.data.from_emp_id || employeeId,
              from_name: res.data.data.from_name || tempReply.from_name,
              reply_message: res.data.data.reply_message || text,
              created_at: res.data.data.created_at || tempReply.created_at,
            }
          : null;

      if (saved) {
        setWishes((ws) =>
          ws.map((w) =>
            w.id === wishId
              ? {
                  ...w,
                  replies: (w.replies || []).map((r) => (r.id === tempReply.id ? saved : r)),
                }
              : w
          )
        );
      } else {
        // fallback: hard refresh comments from server
        loadWishes();
      }

      showSuccessToast("Comment posted! 💬");
    } catch (err) {
      console.error("❌ Failed to post comment:", err);
      showErrorToast("Failed to post comment. Please try again.");
      // rollback
      setWishes((ws) =>
        ws.map((w) =>
          w.id === wishId
            ? { ...w, replies: (w.replies || []).filter((r) => r.id !== tempReply.id) }
            : w
        )
      );
    }
  };

  return (
    <>
      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
        .animate-slide-in { animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .animate-fade-in { animation: fadeIn 0.3s ease-out; }
        .animate-scale-in { animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .wish-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .wish-card:hover { transform: translateY(-4px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04); }
        .glass-effect { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
        .like-button { transition: all 0.2s ease; }
        .like-button:hover { transform: scale(1.1); }
        .like-button:active { transform: scale(0.95); }
      `}</style>

      <div
        className="fixed inset-0 z-50 flex justify-end animate-fade-in"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose?.();
        }}
        style={{
          background:
            "linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)",
          backdropFilter: "blur(4px)",
        }}
      >
        <div className="glass-effect h-full w-[480px] max-w-[95%] shadow-2xl flex flex-col animate-slide-in overflow-hidden relative">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />

          {/* Header */}
          <div className="relative px-6 py-5 border-b border-gray-100">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-50/50 to-pink-50/50" />
            <div className="relative flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg animate-float">
                  <Sparkles className="text-white" size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Wishes Received
                  </h2>
                  <p className="text-xs text-gray-500">Your special moments</p>
                </div>
              </div>
              <button
                onClick={() => onClose?.()}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all duration-200 hover:rotate-90"
                aria-label="Close wishes panel"
              >
                <X size={22} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {loading ? (
              <div className="flex flex-col items-center justify-center p-12 space-y-4">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 border-4 border-purple-200 rounded-full" />
                  <div className="absolute inset-0 border-4 border-purple-600 rounded-full border-t-transparent animate-spin" />
                </div>
                <p className="text-gray-600 font-medium">Loading your wishes...</p>
              </div>
            ) : error ? (
              <div className="text-center p-12 animate-scale-in">
                <div className="text-6xl mb-4">😔</div>
                <p className="text-red-600 font-medium">{error}</p>
              </div>
            ) : wishes.length === 0 ? (
              <div className="text-center p-12 animate-scale-in">
                <div className="text-6xl mb-4 animate-float">🎁</div>
                <p className="text-gray-500 font-medium">No wishes yet</p>
                <p className="text-sm text-gray-400 mt-2">Your wishes will appear here</p>
              </div>
            ) : (
              wishes.map((wish, index) => (
                <div
                  key={`${wish.id}-${wish.notification_id || "n"}`}
                  className="wish-card animate-scale-in"
                  style={{ animationDelay: `${index * 0.06}s` }}
                >
                  <div className={`bg-gradient-to-br ${wishGradient(wish.wish_type)} rounded-2xl p-1 shadow-lg`}>
                    <div className="bg-white rounded-xl p-4">
                      <div className="flex items-start space-x-4">
                        <div className="relative">
                          <div className="text-4xl transform transition-transform hover:scale-110 hover:rotate-12">
                            {wishIcon(wish.wish_type)}
                          </div>
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="font-bold text-gray-900 truncate">{wish.sender_name}</span>
                            <span className="text-sm text-gray-500">sent a wish</span>
                          </div>

                          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl mb-2 shadow-sm border border-purple-100">
                            <p className="text-gray-800 leading-relaxed">{wish.wish_message}</p>
                          </div>

                          <p className="text-xs text-gray-400 flex items-center space-x-1 mb-3">
                            <span>📅</span>
                            <span>{formatDate(wish.created_at)}</span>
                          </p>

                          {/* actions */}
                          <div className="flex items-center space-x-6 mb-3">
                            <button
                              onClick={() => handleLike(wish.id)}
                              className="like-button flex items-center space-x-2 text-sm font-medium text-gray-600 hover:text-red-500 group"
                            >
                              <div className="p-1.5 rounded-full group-hover:bg-red-50 transition-colors">
                                <Heart size={18} className="group-hover:fill-red-500 transition-all" />
                              </div>
                              <span className="group-hover:scale-105 transition-transform">
                                {wish.likes} {wish.likes === 1 ? "Love" : "Loves"}
                              </span>
                            </button>

                            <button
                              onClick={() =>
                                setActiveCommentBox((cur) => (cur === wish.id ? null : wish.id))
                              }
                              className="like-button flex items-center space-x-2 text-sm font-medium text-gray-600 hover:text-blue-500 group"
                            >
                              <div className="p-1.5 rounded-full group-hover:bg-blue-50 transition-colors">
                                <MessageSquare size={18} />
                              </div>
                              <span className="group-hover:scale-105 transition-transform">
                                {(wish.replies || []).length}{" "}
                                {(wish.replies || []).length === 1 ? "Comment" : "Comments"}
                              </span>
                            </button>
                          </div>

                          {/* replies */}
                          {wish.replies?.length > 0 && (
                            <div className="space-y-2 mb-3">
                              {wish.replies.map((reply) => (
                                <div
                                  key={reply.id}
                                  className="bg-gray-50 p-3 rounded-lg text-sm border border-gray-100 hover:border-gray-200 transition-colors"
                                >
                                  <span className="font-semibold text-gray-900">{reply.from_name}</span>
                                  <span className="text-gray-600">: {reply.reply_message}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* comment box */}
                          {activeCommentBox === wish.id && (
                            <div className="flex space-x-2">
                              <input
                                type="text"
                                placeholder="Write a heartfelt comment..."
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handlePostComment(wish.id);
                                }}
                              />
                              <button
                                onClick={() => handlePostComment(wish.id)}
                                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2.5 text-sm font-medium rounded-xl hover:from-purple-600 hover:to-pink-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                              >
                                Post
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default WishesNotification;
