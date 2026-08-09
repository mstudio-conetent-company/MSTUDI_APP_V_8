import React, { useState } from "react";
import { ThemeConfig } from "../types";
import { X, Settings, Bell, BellOff, Moon, Sun, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  notificationsEnabled: boolean;
  onToggleNotifications: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  themeConfig: ThemeConfig;
  onUpdateTheme: (updated: Partial<ThemeConfig>) => void;
}

export const SettingsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  notificationsEnabled,
  onToggleNotifications,
  darkMode,
  onToggleDarkMode,
}) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleNotificationClick = () => {
    onToggleNotifications();
    triggerToast(
      !notificationsEnabled ? "Notifications turned ON" : "Notifications turned OFF"
    );
  };

  const handleDarkModeClick = (enableDark: boolean) => {
    if (darkMode !== enableDark) {
      onToggleDarkMode();
      triggerToast(enableDark ? "Dark Mode enabled" : "White Mode enabled");
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className={`w-full max-w-sm rounded-3xl p-5 border shadow-2xl overflow-hidden relative ${
            darkMode
              ? "bg-zinc-900 text-zinc-100 border-zinc-800"
              : "bg-white text-zinc-900 border-zinc-200"
          }`}
        >
          {/* Toast Notification Alert Banner */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg flex items-center space-x-1.5 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{toastMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Modal Header */}
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-2xl bg-amber-500/10 text-amber-500">
                <Settings className="w-5 h-5 animate-spin-slow" />
              </div>
              <div>
                <h3 className="text-base font-extrabold tracking-tight">App Settings</h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Manage notifications & theme
                </p>
              </div>
            </div>
            <button
              id="settings-modal-close"
              onClick={onClose}
              className="p-2 rounded-full text-zinc-400 hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              aria-label="Close settings"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* 1. NOTIFICATION TOGGLE SECTION */}
            <div className="p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/60 flex items-center justify-between transition-all">
              <div className="flex items-center space-x-3 pr-2">
                <div
                  className={`p-2.5 rounded-xl transition-colors ${
                    notificationsEnabled
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-zinc-200 dark:bg-zinc-700 text-zinc-400"
                  }`}
                >
                  {notificationsEnabled ? (
                    <Bell className="w-5 h-5" />
                  ) : (
                    <BellOff className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-bold">Notifications</span>
                    <span
                      className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                        notificationsEnabled
                          ? "bg-emerald-500/20 text-emerald-500"
                          : "bg-zinc-200 dark:bg-zinc-700 text-zinc-400"
                      }`}
                    >
                      {notificationsEnabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-tight">
                    {notificationsEnabled
                      ? "Receiving breaking news & story updates"
                      : "Push notifications turned off"}
                  </p>
                </div>
              </div>

              {/* Notification Toggle Switch */}
              <button
                id="toggle-notifications-btn"
                onClick={handleNotificationClick}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  notificationsEnabled ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-600"
                }`}
                role="switch"
                aria-checked={notificationsEnabled}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    notificationsEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* 2. DARK / WHITE MODE TOGGLE SECTION */}
            <div className="p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/60 transition-all">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center space-x-3">
                  <div
                    className={`p-2.5 rounded-xl transition-colors ${
                      darkMode
                        ? "bg-indigo-500/15 text-indigo-400"
                        : "bg-amber-500/15 text-amber-500"
                    }`}
                  >
                    {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-bold">Theme Mode</span>
                      <span
                        className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                          darkMode
                            ? "bg-indigo-500/20 text-indigo-400"
                            : "bg-amber-500/20 text-amber-600"
                        }`}
                      >
                        {darkMode ? "Dark Mode" : "White Mode"}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-tight">
                      Switch between Dark and White (Light) theme
                    </p>
                  </div>
                </div>
              </div>

              {/* Segmented Dark / White Toggle Buttons */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-200/80 dark:bg-zinc-900/80">
                <button
                  id="theme-white-mode-btn"
                  onClick={() => handleDarkModeClick(false)}
                  className={`flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    !darkMode
                      ? "bg-white text-zinc-900 shadow-md ring-1 ring-zinc-200"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>White Mode</span>
                </button>
                <button
                  id="theme-dark-mode-btn"
                  onClick={() => handleDarkModeClick(true)}
                  className={`flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    darkMode
                      ? "bg-zinc-800 text-white shadow-md ring-1 ring-zinc-700"
                      : "text-zinc-500 hover:text-zinc-700"
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Dark Mode</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
