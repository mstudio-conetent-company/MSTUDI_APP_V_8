import React, { useState, useEffect } from "react";
import { ThemeConfig, NewsCategory, Article } from "../types";
import { PALETTES } from "../utils/theme";
import { UserSession } from "./AuthLoginModal";
import {
  User,
  Bookmark,
  Flame,
  Moon,
  Sun,
  X,
  Edit2,
  Check,
  Bell,
  Sliders,
  Mail,
  BookOpen,
  Film,
  Star,
  ChevronRight,
  Vote,
  LogIn,
  ShieldCheck,
  UserCheck,
  Link2,
  Copy,
  ExternalLink,
  Share2,
  Building2,
  Download,
  Award,
  QrCode,
  Lock,
  Clock,
  LogOut
} from "lucide-react";
import { motion } from "motion/react";

interface RatingHistoryItem {
  id: string;
  movieTitle: string;
  posterUrl?: string;
  rating: number;
  date: string;
}

interface PollHistoryItem {
  id: string;
  question: string;
  votedOption: string;
  date: string;
}

interface Props {
  themeConfig: ThemeConfig;
  onUpdateTheme: (updated: Partial<ThemeConfig>) => void;
  savedCount: number;
  highlightsCount: number;
  onCloseProfile: () => void;
  savedArticles?: Article[];
  onExpandArticle?: (article: Article) => void;
  onToggleBookmark?: (article: Article) => void;
  userSession?: UserSession;
  onUpdateUserSession?: (updated: Partial<UserSession>) => void;
  onOpenAuthModal?: (initialMode?: "login" | "staff") => void;
  onLogout?: () => void;
  onOpenDashboard?: () => void;
  notificationsEnabled?: boolean;
  onToggleNotifications?: () => void;
  onOpenSettings?: () => void;
}

const ALL_CATEGORIES: NewsCategory[] = [
  "Movies & TV Shows",
  "Music & Podcasts",
  "Gaming & Live Streaming",
  "Celebrity & Pop Culture",
  "Live Events & Shows",
  "Football",
  "Gaming",
  "Pan-India",
  "Red Carpet",
  "Fashion",
  "Mollywood",
  "Hollywood"
];

export const ProfileView: React.FC<Props> = ({
  themeConfig,
  onUpdateTheme,
  savedCount,
  highlightsCount,
  onCloseProfile,
  savedArticles = [],
  onExpandArticle,
  onToggleBookmark,
  userSession,
  onUpdateUserSession,
  onOpenAuthModal,
  onLogout,
  onOpenDashboard,
  notificationsEnabled = true,
  onToggleNotifications,
  onOpenSettings
}) => {
  const activePalette = PALETTES[themeConfig.palette][themeConfig.darkMode ? "dark" : "light"];

  // Profile Preferences State
  const [userName, setUserName] = useState(userSession?.name || (userSession?.isLoggedIn ? "Member" : "Cinema Fan"));
  const [userEmail, setUserEmail] = useState(userSession?.email || "");
  const [userTagline, setUserTagline] = useState("Entertainment & Cinema Reader");
  const [preferredTopics, setPreferredTopics] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("flickmeter_user_preferred_topics");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ["Movies & TV Shows", "Mollywood"];
  });

  useEffect(() => {
    try {
      localStorage.setItem("flickmeter_user_preferred_topics", JSON.stringify(preferredTopics));
    } catch (e) {}
  }, [preferredTopics]);

  useEffect(() => {
    const handlePrefUpdate = () => {
      try {
        const saved = localStorage.getItem("flickmeter_user_preferred_topics");
        if (saved) {
          setPreferredTopics(JSON.parse(saved));
        }
      } catch (e) {}
    };

    window.addEventListener("menu_preference_updated", handlePrefUpdate);
    return () => window.removeEventListener("menu_preference_updated", handlePrefUpdate);
  }, []);
  const [enableNotifications, setEnableNotifications] = useState<boolean>(true);

  useEffect(() => {
    if (userSession?.isLoggedIn) {
      setUserName(userSession.name);
      setUserEmail(userSession.email);
    }
  }, [userSession]);

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [showSavedToast, setShowSavedToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("Profile saved successfully!");

  const [showAllSaved, setShowAllSaved] = useState<boolean>(false);
  const [showAllRatings, setShowAllRatings] = useState<boolean>(false);
  const [showAllPolls, setShowAllPolls] = useState<boolean>(false);

  // Poll Participation History State
  const [pollHistory, setPollHistory] = useState<PollHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem("flickmeter_user_poll_history");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem("flickmeter_user_poll_history", JSON.stringify(pollHistory));
    } catch (e) {
      // ignore
    }
  }, [pollHistory]);

  // Movie Rating History State (synced with localStorage)
  const [movieHistory, setMovieHistory] = useState<RatingHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem("flickmeter_user_history");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem("flickmeter_user_history", JSON.stringify(movieHistory));
    } catch (e) {
      // ignore
    }
  }, [movieHistory]);

  const toggleCategoryPreference = (cat: NewsCategory) => {
    if (preferredTopics.includes(cat)) {
      setPreferredTopics(preferredTopics.filter((c) => c !== cat));
    } else {
      setPreferredTopics([...preferredTopics, cat]);
    }
  };

  const handleLoginWithProvider = (provider: "google" | "facebook" | "apple" | "email") => {
    if (provider === "email" && onOpenAuthModal) {
      onOpenAuthModal("login");
      return;
    }
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ", " + new Date().toLocaleDateString();
    const nameMap = {
      google: "Google Member",
      facebook: "Facebook Member",
      apple: "Apple Mail Reader",
      email: "Cinema Member"
    };
    const emailMap = {
      google: "user@google.com",
      facebook: "user@facebook.com",
      apple: "alex.rivers@icloud.com",
      email: "user@flickpulse.app"
    };

    if (onUpdateUserSession) {
      onUpdateUserSession({
        isLoggedIn: true,
        name: nameMap[provider],
        email: emailMap[provider],
        provider,
        uid: `user_${Date.now()}`,
        lastLoginAt: timestamp,
        lastUpdated: timestamp
      });
    }
    setUserName(nameMap[provider]);
    setUserEmail(emailMap[provider]);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2500);
  };

  const handleSaveProfile = () => {
    if (!userSession?.isLoggedIn) return;
    setIsEditing(false);
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ", " + new Date().toLocaleDateString();
    if (onUpdateUserSession) {
      onUpdateUserSession({
        name: userName,
        email: userEmail,
        lastUpdated: timestamp
      });
    }
    setToastMessage("Profile saved successfully!");
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2500);
  };

  const handleLogout = () => {
    if (onUpdateUserSession) {
      onUpdateUserSession({
        isLoggedIn: false,
        name: "",
        email: "",
        provider: undefined,
        uid: undefined
      });
    }
    setUserName("Cinema Fan");
    setUserEmail("");
    setIsEditing(false);
    setToastMessage("Logged out successfully!");
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2500);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      className={`absolute inset-0 z-30 flex flex-col p-4 sm:p-6 overflow-y-auto pb-20 sm:pb-24 ${
        themeConfig.darkMode ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      {/* Top Bar Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800 mb-4">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">Profile & Activity</h2>
          <p className={`text-xs ${themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600 font-medium"}`}>Manage your account, cinema preferences, saved items & history</p>
        </div>
        <button
          onClick={onCloseProfile}
          className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Close Profile"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Profile Saved / Logout Feedback Toast */}
      {showSavedToast && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mb-4 p-3 rounded-2xl bg-teal-500 text-white text-xs font-bold flex items-center justify-between shadow-lg"
        >
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        </motion.div>
      )}

      {/* Editable Profile Identity Card */}
      <div
        className={`p-5 rounded-3xl border mb-5 transition-all ${
          themeConfig.darkMode ? "bg-zinc-900/90 border-zinc-800" : "bg-white border-zinc-200 shadow-sm"
        }`}
      >
        {/* Account Status Banner */}
        <div className="mb-4 pb-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <div className={`p-1.5 rounded-lg ${userSession?.isLoggedIn ? "bg-emerald-500/20 text-emerald-500" : "bg-amber-500/20 text-amber-500"}`}>
              {userSession?.isLoggedIn ? <UserCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                {userSession?.isLoggedIn ? `Member Profile (${userSession.email})` : "Guest Mode — Log in to Edit Profile"}
              </p>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                {userSession?.isLoggedIn ? "Profile editing unlocked" : "Sign in to customize name, email, bio & preferred topics"}
              </p>
            </div>
          </div>

          {userSession?.isLoggedIn ? (
            <div className="flex items-center space-x-1.5">
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20 flex items-center space-x-1">
                <Check className="w-3 h-3" />
                <span>Logged In</span>
              </span>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all text-[10px] font-bold border border-rose-500/20 flex items-center space-x-1 cursor-pointer active:scale-95"
                  title="Log Out"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Logout</span>
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => {
                if (onOpenAuthModal) onOpenAuthModal("login");
              }}
              className="px-3 py-1.5 rounded-full text-[11px] font-black bg-[#b4e61d] text-slate-950 hover:bg-[#a2d60f] transition-all cursor-pointer shadow-sm active:scale-95"
            >
              Sign In
            </button>
          )}
        </div>

        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center space-x-3.5">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl text-slate-950 shadow-md bg-[#b4e61d]`}
            >
              {getInitials(userName || "MR")}
            </div>
            <div>
              <h3 className="text-base font-extrabold">{userName}</h3>
              <p className="text-xs text-zinc-400 font-medium">{userTagline}</p>
            </div>
          </div>

          {/* ICON ONLY EDIT / SAVE BUTTON */}
          <button
            onClick={() => {
              if (!userSession?.isLoggedIn) {
                if (onOpenAuthModal) onOpenAuthModal("login");
                return;
              }
              if (isEditing) {
                handleSaveProfile();
              } else {
                setIsEditing(true);
              }
            }}
            className={`p-2.5 rounded-full transition-all shadow-md shrink-0 ${
              isEditing
                ? "bg-[#b4e61d] text-slate-950 hover:bg-[#a2d60f]"
                : userSession?.isLoggedIn
                ? themeConfig.darkMode
                  ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 cursor-pointer"
                  : "bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200 cursor-pointer"
                : "bg-[#b4e61d]/20 text-[#b4e61d] border border-[#b4e61d]/30 cursor-pointer"
            }`}
            title={!userSession?.isLoggedIn ? "Log in to edit profile" : isEditing ? "Save Profile" : "Edit Profile"}
          >
            {isEditing ? <Check className="w-4 h-4 text-slate-950 stroke-[3]" /> : userSession?.isLoggedIn ? <Edit2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          </button>
        </div>

        {/* Profile Inputs */}
        {isEditing && userSession?.isLoggedIn && (
          <div className="space-y-3 mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <div>
              <label className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Full Name</label>
              <div className="flex items-center px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs">
                <User className="w-3.5 h-3.5 text-zinc-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full bg-transparent border-none outline-none font-semibold text-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Email Address</label>
              <div className="flex items-center px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs">
                <Mail className="w-3.5 h-3.5 text-zinc-400 mr-2 shrink-0" />
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full bg-transparent border-none outline-none font-semibold text-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Reader Bio / Tagline</label>
              <input
                type="text"
                value={userTagline}
                onChange={(e) => setUserTagline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-zinc-100 outline-none"
              />
            </div>
          </div>
        )}
      </div>      {/* Reader Statistics Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
        <div
          className={`p-3.5 rounded-2xl border text-center ${
            themeConfig.darkMode ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-zinc-200"
          }`}
        >
          <Flame className="w-5 h-5 text-[#b4e61d] mx-auto mb-1" />
          <div className="text-base font-extrabold">{userSession?.isLoggedIn ? 1 : 0}</div>
          <div className={`text-[10px] uppercase font-bold ${themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600"}`}>Day Streak</div>
        </div>

        <div
          className={`p-3.5 rounded-2xl border text-center ${
            themeConfig.darkMode ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-zinc-200"
          }`}
        >
          <Bookmark className="w-5 h-5 text-[#b4e61d] mx-auto mb-1" />
          <div className="text-base font-extrabold">{savedArticles.length || savedCount}</div>
          <div className={`text-[10px] uppercase font-bold ${themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600"}`}>Saved Items</div>
        </div>

        <div
          className={`p-3.5 rounded-2xl border text-center ${
            themeConfig.darkMode ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-zinc-200"
          }`}
        >
          <Film className="w-5 h-5 text-[#b4e61d] mx-auto mb-1" />
          <div className="text-base font-extrabold">{movieHistory.length}</div>
          <div className={`text-[10px] uppercase font-bold ${themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600"}`}>Movie Ratings</div>
        </div>

        <div
          className={`p-3.5 rounded-2xl border text-center ${
            themeConfig.darkMode ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-zinc-200"
          }`}
        >
          <Vote className="w-5 h-5 text-[#b4e61d] mx-auto mb-1" />
          <div className="text-base font-extrabold">{pollHistory.length}</div>
          <div className={`text-[10px] uppercase font-bold ${themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600"}`}>Poll Votes</div>
        </div>
      </div>

      {/* Saved Items Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center space-x-2">
            <Bookmark className="w-4 h-4 text-[#b4e61d]" />
            <h3 className="text-sm font-extrabold tracking-tight">Saved Items</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#b4e61d]/20 text-[#b4e61d]">
              {savedArticles.length}
            </span>
          </div>
        </div>

        {savedArticles.length === 0 ? (
          <div
            className={`p-5 rounded-2xl border text-center ${
              themeConfig.darkMode ? "bg-zinc-900/40 border-zinc-800 text-zinc-500" : "bg-white border-zinc-200 text-zinc-400"
            }`}
          >
            <Bookmark className="w-7 h-7 mx-auto mb-2 opacity-40 text-[#b4e61d]" />
            <p className="text-xs font-semibold">No saved articles or movies yet.</p>
            <p className="text-[11px] opacity-75 mt-0.5">Bookmark items in feed to view them here.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {(showAllSaved ? savedArticles : savedArticles.slice(0, 3)).map((item) => (
              <div
                key={item.id}
                onClick={() => onExpandArticle && onExpandArticle(item)}
                className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer group transition-all ${
                  themeConfig.darkMode
                    ? "bg-zinc-900/80 border-zinc-800 hover:border-[#b4e61d]/50 hover:bg-zinc-900"
                    : "bg-white border-zinc-200 hover:border-[#b4e61d]/50 hover:shadow-sm"
                }`}
              >
                <div className="flex items-center space-x-3 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="overflow-hidden">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#b4e61d] block truncate">
                      {item.category}
                    </span>
                    <h4 className="text-xs font-bold line-clamp-1 group-hover:text-[#b4e61d] transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-[10px] text-zinc-400">{item.publishedAt} • {item.readTime}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-[#b4e61d] transition-colors" />
                </div>
              </div>
            ))}

            {savedArticles.length > 3 && (
              <button
                onClick={() => setShowAllSaved(!showAllSaved)}
                className="w-full mt-2 py-2 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-800 text-[#b4e61d] hover:bg-[#b4e61d]/10 transition-colors"
              >
                {showAllSaved ? "Show Less" : `Show More (${savedArticles.length - 3} more)`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Movie Rating History Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center space-x-2">
            <Film className="w-4 h-4 text-[#b4e61d]" />
            <h3 className="text-sm font-extrabold tracking-tight">Movie Rating History</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#b4e61d]/20 text-[#b4e61d]">
              {movieHistory.length}
            </span>
          </div>
        </div>

        {movieHistory.length === 0 ? (
          <div
            className={`p-5 rounded-2xl border text-center ${
              themeConfig.darkMode ? "bg-zinc-900/40 border-zinc-800 text-zinc-500" : "bg-white border-zinc-200 text-zinc-400"
            }`}
          >
            <Film className="w-7 h-7 mx-auto mb-2 opacity-40 text-[#b4e61d]" />
            <p className="text-xs font-semibold">No movie ratings recorded yet.</p>
            <p className="text-[11px] opacity-75 mt-0.5">Rate movies in FlickPulse Cinema to build history.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {(showAllRatings ? movieHistory : movieHistory.slice(0, 3)).map((hist) => (
              <div
                key={hist.id}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  themeConfig.darkMode ? "bg-zinc-900/80 border-zinc-800" : "bg-white border-zinc-200"
                }`}
              >
                <div className="flex items-center space-x-3 overflow-hidden">
                  {hist.posterUrl ? (
                    <img
                      src={hist.posterUrl}
                      alt={hist.movieTitle}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#b4e61d]/20 text-[#b4e61d] flex items-center justify-center font-bold text-xs shrink-0">
                      <Film className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold truncate">{hist.movieTitle}</h4>
                    <div className="flex flex-wrap items-center gap-1 mt-0.5">
                      <div className="flex items-center space-x-1 px-2 py-0.5 rounded-md bg-[#b4e61d]/15 border border-[#b4e61d]/30 text-[#b4e61d] shrink-0">
                        <Star className="w-3 h-3 fill-[#b4e61d] text-[#b4e61d]" />
                        <span className="text-[11px] font-extrabold">{hist.rating} / 10</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 shrink-0">• {hist.date}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {movieHistory.length > 3 && (
              <button
                onClick={() => setShowAllRatings(!showAllRatings)}
                className="w-full mt-2 py-2 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-800 text-[#b4e61d] hover:bg-[#b4e61d]/10 transition-colors"
              >
                {showAllRatings ? "Show Less" : `Show More (${movieHistory.length - 3} more)`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Poll Participation History Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center space-x-2">
            <Vote className="w-4 h-4 text-[#b4e61d]" />
            <h3 className="text-sm font-extrabold tracking-tight">Poll Participation History</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#b4e61d]/20 text-[#b4e61d]">
              {pollHistory.length}
            </span>
          </div>
        </div>

        {pollHistory.length === 0 ? (
          <div
            className={`p-5 rounded-2xl border text-center ${
              themeConfig.darkMode ? "bg-zinc-900/40 border-zinc-800 text-zinc-500" : "bg-white border-zinc-200 text-zinc-400"
            }`}
          >
            <Vote className="w-7 h-7 mx-auto mb-2 opacity-40 text-[#b4e61d]" />
            <p className="text-xs font-semibold">No poll participation recorded yet.</p>
            <p className="text-[11px] opacity-75 mt-0.5">Vote on polls in stories to build history.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {(showAllPolls ? pollHistory : pollHistory.slice(0, 3)).map((poll) => (
              <div
                key={poll.id}
                className={`p-3.5 rounded-2xl border flex items-start justify-between transition-all ${
                  themeConfig.darkMode ? "bg-zinc-900/80 border-zinc-800" : "bg-white border-zinc-200"
                }`}
              >
                <div className="space-y-1 pr-2 overflow-hidden">
                  <h4 className="text-xs font-bold leading-snug">{poll.question}</h4>
                  <div className="flex items-center space-x-1.5 text-[11px] text-[#b4e61d] font-semibold">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{poll.votedOption}</span>
                  </div>
                  <span className="text-[10px] text-zinc-400 block">{poll.date}</span>
                </div>
              </div>
            ))}

            {pollHistory.length > 3 && (
              <button
                onClick={() => setShowAllPolls(!showAllPolls)}
                className="w-full mt-2 py-2 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-800 text-[#b4e61d] hover:bg-[#b4e61d]/10 transition-colors"
              >
                {showAllPolls ? "Show Less" : `Show More (${pollHistory.length - 3} more)`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* App Preferences & Settings */}
      <div className="space-y-2.5 mb-6">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 px-1">Reader Settings</h4>

        {/* Dark Mode Switch */}
        <div
          onClick={() => onUpdateTheme({ darkMode: !themeConfig.darkMode })}
          className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
            themeConfig.darkMode ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-zinc-200"
          }`}
        >
          <div className="flex items-center space-x-3">
            {themeConfig.darkMode ? (
              <Moon className="w-4 h-4 text-[#b4e61d]" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <div>
              <div className="text-xs font-bold">Dark Mode</div>
              <div className="text-[10px] text-zinc-400">Eye-safe OLED dark canvas</div>
            </div>
          </div>

          <div
            className={`w-10 h-6 rounded-full p-1 transition-colors ${
              themeConfig.darkMode ? "bg-[#b4e61d]" : "bg-zinc-300"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full transition-transform ${
                themeConfig.darkMode ? "translate-x-4 bg-slate-950" : "translate-x-0 bg-white"
              }`}
            />
          </div>
        </div>

        {/* Push Notifications Toggle */}
        <div
          onClick={() => {
            if (onToggleNotifications) {
              onToggleNotifications();
            }
          }}
          className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
            themeConfig.darkMode ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-zinc-200"
          }`}
        >
          <div className="flex items-center space-x-3">
            <Bell className="w-4 h-4 text-rose-500" />
            <div>
              <div className="text-xs font-bold">Breaking News Alerts ({notificationsEnabled ? "ON" : "OFF"})</div>
              <div className="text-[10px] text-zinc-400">Instant top story notifications</div>
            </div>
          </div>

          <div
            className={`w-10 h-6 rounded-full p-1 transition-colors ${
              notificationsEnabled ? "bg-teal-500" : "bg-zinc-300"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                notificationsEnabled ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </div>
        </div>

        {/* Minimal Admin Dashboard Entry Button */}
        {onOpenDashboard && (
          <div
            onClick={onOpenDashboard}
            className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
              themeConfig.darkMode
                ? "bg-rose-950/30 border-rose-900/40 hover:bg-rose-950/50 text-rose-200"
                : "bg-rose-50/80 border-rose-200 hover:bg-rose-100/80 text-rose-900"
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-xs">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-rose-600 dark:text-rose-400">Publishing Dashboard</div>
                <div className="text-[10px] text-zinc-400">Publish articles & manage content feed</div>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-xs">
              Open
            </span>
          </div>
        )}

        {/* Full-width Logout Action Button */}
        {onLogout && userSession?.isLoggedIn && (
          <div className="pt-2">
            <button
              onClick={onLogout}
              className="w-full py-3.5 px-4 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-extrabold text-xs border border-rose-500/20 transition-all flex items-center justify-center space-x-2 cursor-pointer active:scale-[0.98] shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
