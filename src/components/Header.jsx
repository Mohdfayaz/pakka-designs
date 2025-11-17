// File: src/components/Header.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell, FaComments, FaBolt } from "react-icons/fa";
import { IoMenuOutline } from "react-icons/io5";
import axios from "axios";

import { useAuth } from "../context/AuthContext";
import WishesNotification from "./EmployeeHovercard/WishesNotification";
import { showWishReceivedToast } from "../utils/toastNotifications";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5550";

const Header = () => {
  const navigate = useNavigate();

  // UI state
  const [searchText, setSearchText] = useState("");
  const [open, setOpen] = useState(false);
  const [showWishes, setShowWishes] = useState(false);

  // Notifications
  const [unreadCount, setUnreadCount] = useState(0);
  const lastWishIdRef = useRef(null); // why: prevent duplicate toasts across renders

  // Auth/user
  const { user, logout } = useAuth();
  const employeeId = user?.emp_id || user?.id; // why: backend may return either

  // Refs
  const dropdownRef = useRef(null);

  // Fetch unread count
  const fetchUnreadCount = async () => {
    if (!employeeId) return;
    try {
      const res = await axios.get(`${API_BASE}/api/unread-count/${employeeId}`);
      setUnreadCount(res.data?.count || 0);
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    }
  };

  // Poll unread count
  useEffect(() => {
    if (!employeeId) return;
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [employeeId]);

  // Poll latest wishes → toast on new
  useEffect(() => {
    if (!employeeId) return;
    const checkNewWishes = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/my-wishes/${employeeId}`);
        const wishes = res.data || [];
        if (wishes.length > 0) {
          const newest = wishes[0];
          if (lastWishIdRef.current === null) {
            lastWishIdRef.current = newest.id; // why: suppress initial toast on first load
          } else if (newest.id !== lastWishIdRef.current && !newest.is_read) {
            showWishReceivedToast(newest.sender_name || "Someone", newest.wish_type || "generic");
            lastWishIdRef.current = newest.id;
            fetchUnreadCount();
          }
        }
      } catch (error) {
        console.error("Failed to check new wishes:", error);
      }
    };
    const wishInterval = setInterval(checkNewWishes, 10000);
    return () => clearInterval(wishInterval);
  }, [employeeId]);

  // Outside click to close profile dropdown + ESC to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  // Handlers
  const handleSearchChange = (e) => setSearchText(e.target.value);

  const handleProfileClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(false);
    navigate("/profile/me");
  };

  const handleLogout = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(false);
    if (logout) logout();
    navigate("/");
  };

  const handleBellClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowWishes(true);
    if (employeeId && unreadCount > 0) {
      try {
        await axios.post(`${API_BASE}/api/mark-all-read/${employeeId}`);
        setUnreadCount(0); // why: immediate UI feedback
      } catch (error) {
        console.error("Failed to mark all as read:", error);
      }
    }
  };

  const handleCloseWishes = () => {
    setShowWishes(false);
    fetchUnreadCount();
  };

  const handleProfileDropdownClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen((v) => !v);
  };

  const getUserInitials = () => {
    if (user?.name) {
      const parts = user.name.trim().split(/\s+/);
      if (parts.length > 1) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      return parts[0].slice(0, 2).toUpperCase();
    }
    return "S2";
  };

  return (
    <>
      <header className="bg-white px-4 md:px-6 py-3 flex items-center justify-between w-full shadow-sm sticky top-0 z-50">
        {/* Brand */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/home")}>
          <div className="bg-gradient-to-r from-purple-400 to-pink-500 p-2 rounded-lg shadow-md">
            <FaBolt className="text-white text-2xl" />
          </div>
          <span className="font-extrabold text-xl md:text-2xl bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
            S2INTEGRATORS
          </span>
        </div>

        {/* Search */}
        <div className="hidden md:flex flex-1 justify-center">
          <div className="relative w-2/4">
            <input
              type="text"
              value={searchText}
              onChange={handleSearchChange}
              placeholder="Search anything..."
              className="w-full pl-5 pr-20 py-2 rounded-2xl bg-gray-100 text-gray-800 placeholder-gray-400 font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all duration-200"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-white border text-xs px-2 py-1 rounded font-medium text-gray-400 shadow-sm">
              ⌘K
            </span>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-4">
          {/* Bell */}
          <button
            onClick={handleBellClick}
            className="relative cursor-pointer hover:scale-110 transition duration-200 bg-transparent border-none p-0"
            aria-label="Show notifications"
            type="button"
          >
            <FaBell className="text-gray-600 text-xl" />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-pink-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold animate-pulse">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* Chat */}
          <button
            type="button"
            className="cursor-pointer hover:scale-110 transition duration-200 bg-transparent border-none p-0"
            aria-label="Messages"
          >
            <FaComments className="text-gray-600 text-xl" />
          </button>

          {/* Profile */}
          <div className="relative hidden sm:flex" ref={dropdownRef}>
            <button
              type="button"
              className="flex items-center gap-2 bg-gradient-to-r from-purple-400 to-pink-500 rounded-2xl p-2 cursor-pointer hover:opacity-90 transition duration-200 border-none"
              onClick={handleProfileDropdownClick}
              aria-haspopup="true"
              aria-expanded={open}
            >
              <div className="bg-white rounded-full h-8 w-8 flex items-center justify-center font-bold text-purple-500 text-lg">
                {getUserInitials()}
              </div>
              <div className="flex flex-col text-left">
                <span className="text-sm md:text-base text-white font-semibold">
                  {user?.name ? user.name.split(" ")[0] : "Profile"} ▾
                </span>
                <span className="text-xs text-white opacity-80 capitalize">{user?.role || "Member"}</span>
              </div>
            </button>

            {open && (
              <div className="absolute right-0 mt-2 top-full w-48 bg-white shadow-lg rounded-md border z-50">
                <button
                  type="button"
                  onClick={handleProfileClick}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-700 font-medium transition duration-150 border-none bg-transparent"
                >
                  View Profile
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600 font-medium transition duration-150 border-none bg-transparent"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu icon */}
          <button
            type="button"
            className="text-gray-600 text-2xl ml-2 cursor-pointer sm:hidden hover:rotate-90 transition duration-200 bg-transparent border-none p-0"
            aria-label="Menu"
          >
            <IoMenuOutline />
          </button>
        </div>
      </header>

      {/* Wishes panel */}
      {showWishes && <WishesNotification onClose={handleCloseWishes} />}
    </>
  );
};

export default Header;
