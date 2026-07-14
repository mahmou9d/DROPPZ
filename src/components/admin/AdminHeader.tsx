"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Menu, X, CheckCheck, BellOff } from "lucide-react";
import { Link } from "react-router-dom";
import {
  useGetNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
} from "../../hooks/useDashboard";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const formatTimeAgo = (dateString: string) => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "الآن";
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    return `منذ ${diffDays} يوم`;
  } catch (e) {
    return "";
  }
};

export const AdminHeader = ({ sidebarOpen, setSidebarOpen }: HeaderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: notifications = [] } = useGetNotifications();
  const { mutate: markAsRead } = useMarkNotificationAsRead();
  const { mutate: markAllAsRead } = useMarkAllNotificationsAsRead();

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-20 bg-[#1a1d29] border-b border-white/5 flex items-center justify-between px-8 relative z-30">
      <div className="flex items-center gap-4 max-w-2xl">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-3 rounded-xl hover:bg-white/5 shrink-0 flex md:hidden"
        >
          {sidebarOpen ? (
            <X className="w-5 h-5 text-gray-400" />
          ) : (
            <Menu className="w-5 h-5 text-gray-400" />
          )}
        </motion.button>
      </div>

      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="group flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-sm font-medium text-gray-400 hover:text-white hover:border-white/25 hover:bg-white/5 transition-all duration-200"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9L12 2l9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          الصفحة الرئيسية
        </Link>

        {/* Notifications Bell Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(!isOpen)}
            className="p-3 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#b4182d] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#1a1d29] shadow-lg">
                {unreadCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute left-0 mt-3 w-80 md:w-[360px] bg-[#1a1d29]/95 backdrop-blur-xl border border-white/5 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden flex flex-col text-right animate-none"
                dir="rtl"
              >
                {/* Header */}
                <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                  <span className="font-bold text-white text-base">
                    الإشعارات
                  </span>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => markAllAsRead()}
                      className="text-xs text-[#fda481] hover:text-[#b4182d] font-semibold transition-colors flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      تحديد الكل كمقروء
                    </button>
                  )}
                </div>

                {/* List */}
                <div className="max-h-[360px] overflow-y-auto divide-y divide-white/5 custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                        <BellOff className="w-6 h-6 text-gray-500" />
                      </div>
                      <p className="text-gray-400 font-medium text-sm">
                        لا توجد إشعارات حالياً
                      </p>
                      <p className="text-gray-600 text-xs mt-1">
                        سنقوم بإخطارك عندما يحدث شيء جديد
                      </p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => {
                          if (!notification.is_read) {
                            markAsRead(notification.id);
                          }
                        }}
                        className={`px-5 py-4 cursor-pointer transition-all duration-200 flex gap-3 text-right group relative
                          ${notification.is_read ? "bg-transparent opacity-60 hover:opacity-100 hover:bg-white/[0.02]" : "bg-white/[0.04] hover:bg-white/[0.06]"}
                        `}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-200 leading-relaxed font-medium transition-colors group-hover:text-white">
                            {notification.message}
                          </p>
                          <span className="text-[11px] text-gray-500 mt-2 block font-medium">
                            {formatTimeAgo(notification.created_at)}
                          </span>
                        </div>
                        {!notification.is_read && (
                          <div className="flex-shrink-0 flex items-center">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#fda481] shadow-lg shadow-[#fda481]/50 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#fda481] opacity-75"></span>
                            </span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
