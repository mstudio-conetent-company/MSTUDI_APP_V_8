import React, { useState, useEffect } from "react";
import { ThemeConfig } from "../types";
import { UserSession } from "./AuthLoginModal";
import {
  X,
  ArrowLeft,
  Calendar,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  MessageSquare,
  Check,
  Sparkles,
  ChevronDown,
  Globe,
  ShieldCheck,
  ArrowRight,
  Clock,
  User,
  CheckCircle2,
  Tv,
  Film,
  Smartphone,
  LayoutGrid
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface TopicOption {
  id: string;
  name: string;
  categorySlug: string;
  icon: string;
  description: string;
  badge?: string;
}

export const TOPIC_OPTIONS: TopicOption[] = [
  { id: "top-1", name: "Movies & TV Shows", categorySlug: "movies-tv-shows", icon: "🎬", description: "Latest movie releases, trailers & series updates" },
  { id: "top-2", name: "Mollywood (Malayalam)", categorySlug: "mollywood", icon: "🌴", description: "Malayalam cinema news, OTT & interviews" },
  { id: "top-3", name: "Kollywood (Tamil)", categorySlug: "kollywood", icon: "🎭", description: "Tamil cinema highlights, audio launches & stars" },
  { id: "top-4", name: "Bollywood (Hindi)", categorySlug: "bollywood", icon: "🌟", description: "Hindi cinema box office, glam & updates" },
  { id: "top-5", name: "Tollywood (Telugu)", categorySlug: "tollywood", icon: "🍿", description: "Telugu blockbusters, pan-India films & teasers" },
  { id: "top-6", name: "Hollywood & Global", categorySlug: "hollywood", icon: "🎥", description: "Global blockbusters, Oscars & franchise news" },
  { id: "top-7", name: "OTT Releases & Streaming", categorySlug: "ott-releases", icon: "📺", description: "Netflix, Prime Video, Hotstar & SonyLIV highlights", badge: "Trending" },
  { id: "top-8", name: "Box Office Collections", categorySlug: "box-office", icon: "🎟️", description: "Daily collections, record breakers & reports" },
  { id: "top-9", name: "Movie Reviews & Ratings", categorySlug: "movie-reviews", icon: "⭐", description: "Verified critic reviews & fan ratings" },
  { id: "top-10", name: "Music, OST & Podcasts", categorySlug: "music-podcasts", icon: "🎵", description: "Hit soundtracks, background scores & director talk" },
  { id: "top-11", name: "Celebrity & Pop Culture", categorySlug: "celebrity-pop-culture", icon: "✨", description: "Fashion, events, red carpets & lifestyle" },
  { id: "top-12", name: "Sci-Fi & Marvel Universe", categorySlug: "marvel-scifi", icon: "⚡", description: "Superhero sagas, CGI visual effects & fan theories", badge: "Popular" }
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  themeConfig: ThemeConfig;
  userSession: UserSession;
  onLoginSuccess: (session: UserSession) => void;
  onCompleteOnboarding: (selectedTopics: string[]) => void;
}

export const OnboardingFlowModal: React.FC<Props> = ({
  isOpen,
  onClose,
  themeConfig,
  userSession,
  onLoginSuccess,
  onCompleteOnboarding
}) => {
  // Emulator Display Mode: "interactive" (single phone) or "grid" (all 3 screens side by side)
  const [viewMode, setViewMode] = useState<"interactive" | "grid">("interactive");

  // Navigation Steps: "screen-1" (Welcome Back), "screen-2" (Get Started / Sign Up), "screen-3" (Verification OTP), "screen-4" (Topic Selection)
  const [activeScreen, setActiveScreen] = useState<"screen-1" | "screen-2" | "screen-3" | "screen-4">("screen-1");

  // Screen 1 State (Welcome Back / Login)
  const [loginMethod, setLoginMethod] = useState<"phone" | "email">("phone");
  const [loginPhone, setLoginPhone] = useState("+8801775472701");
  const [loginEmail, setLoginEmail] = useState("sarkarraj0766@gmail.com");
  const [loginPassword, setLoginPassword] = useState("••••••••");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Screen 2 State (Get Started / Sign Up)
  const [signupFirstName, setSignupFirstName] = useState("Raj");
  const [signupLastName, setSignupLastName] = useState("Sarkar");
  const [signupEmail, setSignupEmail] = useState("sarkarraj0766@gmail.com");
  const [signupDob, setSignupDob] = useState("15/06/2000");
  const [signupPhoneCode, setSignupPhoneCode] = useState("+1");
  const [signupPhone, setSignupPhone] = useState("(454) 726-0592");
  const [signupPassword, setSignupPassword] = useState("••••••••");
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Screen 3 State (Verification Code)
  const [otpCode, setOtpCode] = useState<string[]>(["", "", "", ""]);

  // Topic Selection State
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("flickpulse_selected_topics");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // fallback
    }
    return ["top-1", "top-2", "top-6", "top-7", "top-8"];
  });

  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNotification(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Actions
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ", " + new Date().toLocaleDateString();
      const identifier = loginMethod === "phone" ? loginPhone : loginEmail;
      const derivedName = identifier.includes("@") ? identifier.split("@")[0] : "Raj Sarkar";
      
      const session: UserSession = {
        isLoggedIn: true,
        name: derivedName.charAt(0).toUpperCase() + derivedName.slice(1),
        email: loginEmail,
        provider: loginMethod === "phone" ? "guest" : "email",
        uid: `user_${Date.now()}`,
        lastLoginAt: timestamp,
        lastUpdated: timestamp
      };

      onLoginSuccess(session);
      setActiveScreen("screen-3"); // Proceed to Verification
    }, 400);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ", " + new Date().toLocaleDateString();
      const fullName = `${signupFirstName.trim()} ${signupLastName.trim()}`.trim() || "Raj Sarkar";

      const session: UserSession = {
        isLoggedIn: true,
        name: fullName,
        email: signupEmail,
        provider: "email",
        uid: `user_${Date.now()}`,
        lastLoginAt: timestamp,
        lastUpdated: timestamp
      };

      onLoginSuccess(session);
      setActiveScreen("screen-3"); // Move to OTP verification
    }, 400);
  };

  const handleSocialLogin = (provider: "google" | "facebook") => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ", " + new Date().toLocaleDateString();
      const name = provider === "google" ? "Google Member" : "Facebook Member";
      const email = provider === "google" ? "user@google.com" : "user@facebook.com";

      const session: UserSession = {
        isLoggedIn: true,
        name,
        email,
        provider,
        uid: `user_${Date.now()}`,
        lastLoginAt: timestamp,
        lastUpdated: timestamp
      };

      onLoginSuccess(session);
      setActiveScreen("screen-3");
    }, 400);
  };

  const handleVerifyOtp = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setActiveScreen("screen-4"); // Move to Topic selection
    }, 400);
  };

  const handleOtpInputChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    const updated = [...otpCode];
    updated[index] = value;
    setOtpCode(updated);

    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-box-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const toggleTopic = (id: string) => {
    if (selectedTopicIds.includes(id)) {
      if (selectedTopicIds.length <= 1) return;
      setSelectedTopicIds(selectedTopicIds.filter((t) => t !== id));
    } else {
      setSelectedTopicIds([...selectedTopicIds, id]);
    }
  };

  const handleFinishAll = () => {
    try {
      localStorage.setItem("flickpulse_selected_topics", JSON.stringify(selectedTopicIds));
      localStorage.setItem("flickpulse_onboarding_completed", "true");
    } catch (e) {
      // ignore
    }
    onCompleteOnboarding(selectedTopicIds);
    onClose();
  };

  // Reusable Phone Frame Header
  const renderPhoneStatusBar = () => (
    <div className="px-6 pt-3 pb-2 flex items-center justify-between text-xs font-semibold text-zinc-400 select-none">
      <span>9:41</span>
      {/* Notch / Dynamic Island */}
      <div className="w-16 h-3 bg-zinc-900 rounded-full flex items-center justify-center">
        <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
      </div>
      <div className="flex items-center space-x-1.5">
        <span className="text-[10px]">5G</span>
        <div className="w-5 h-2.5 rounded-sm border border-zinc-400 flex items-center p-0.5">
          <div className="w-full h-full bg-zinc-400 rounded-2xs" />
        </div>
      </div>
    </div>
  );

  // Screen 1 Layout Content
  const renderScreen1Content = () => (
    <div className="p-6 space-y-5">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
          Welcome Back
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
          Login to access your account
        </p>
      </div>

      {/* Segmented Switcher Pill */}
      <div className="p-1 rounded-full bg-zinc-100 dark:bg-zinc-800/80 flex items-center space-x-1">
        <button
          type="button"
          onClick={() => setLoginMethod("phone")}
          className={`flex-1 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
            loginMethod === "phone"
              ? "bg-[#cbf528] text-zinc-950 shadow-md"
              : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          Phone Number
        </button>
        <button
          type="button"
          onClick={() => setLoginMethod("email")}
          className={`flex-1 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
            loginMethod === "email"
              ? "bg-[#cbf528] text-zinc-950 shadow-md"
              : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          Email
        </button>
      </div>

      {/* Login Form */}
      <form onSubmit={handleLoginSubmit} className="space-y-3.5">
        {loginMethod === "phone" ? (
          <div>
            <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
              Phone Number
            </label>
            <div className="flex items-center px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
              <input
                type="text"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="+8801775472701"
                className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
              Email Address
            </label>
            <div className="flex items-center px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="sarkarraj0766@gmail.com"
                className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
              />
            </div>
          </div>
        )}

        <div>
          <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
            Password
          </label>
          <div className="flex items-center px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
            <input
              type={showLoginPassword ? "text" : "password"}
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setShowLoginPassword(!showLoginPassword)}
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between text-[11px] pt-0.5">
          <label className="flex items-center space-x-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-zinc-300 text-zinc-900 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
            />
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">Remember me</span>
          </label>
          <button
            type="button"
            onClick={() => setNotification("Password reset instructions dispatched!")}
            className="font-bold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:underline cursor-pointer"
          >
            Forget password?
          </button>
        </div>

        {/* Main Lime Green Login Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 rounded-full bg-[#cbf528] hover:bg-[#b8e01d] text-zinc-950 font-black text-xs tracking-wide transition-all shadow-md cursor-pointer mt-1 active:scale-98"
        >
          {isLoading ? "Logging in..." : "Log In"}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-3 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
        </div>
        <span className="relative px-3 bg-white dark:bg-[#121316] text-[10px] font-bold text-zinc-400">
          Or Sign In With
        </span>
      </div>

      {/* Social Login Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => handleSocialLogin("google")}
          className="py-2.5 px-3 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/70 font-bold text-xs flex items-center justify-center space-x-2 text-zinc-800 dark:text-zinc-100 cursor-pointer"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleSocialLogin("facebook")}
          className="py-2.5 px-3 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/70 font-bold text-xs flex items-center justify-center space-x-2 text-zinc-800 dark:text-zinc-100 cursor-pointer"
        >
          <span className="w-3.5 h-3.5 rounded-full bg-[#1877F2] text-white font-black flex items-center justify-center text-[9px]">f</span>
          <span>Facebook</span>
        </button>
      </div>

      {/* Bottom Sign Up Link */}
      <div className="text-center pt-1">
        <p className="text-[11px] text-zinc-500 font-medium">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => setActiveScreen("screen-2")}
            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );

  // Screen 2 Layout Content
  const renderScreen2Content = () => (
    <div className="p-6 space-y-4">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
          Get Started Now
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium max-w-xs mx-auto">
          Create an account or log in to explore about our app
        </p>
      </div>

      {/* Segmented Switcher Pill */}
      <div className="p-1 rounded-full bg-zinc-100 dark:bg-zinc-800/80 flex items-center space-x-1">
        <button
          type="button"
          onClick={() => setActiveScreen("screen-2")}
          className="flex-1 py-2 rounded-full text-xs font-black transition-all cursor-pointer bg-[#cbf528] text-zinc-950 shadow-md"
        >
          Sign Up
        </button>
        <button
          type="button"
          onClick={() => setActiveScreen("screen-1")}
          className="flex-1 py-2 rounded-full text-xs font-black transition-all cursor-pointer text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
        >
          Log In
        </button>
      </div>

      {/* Sign Up Form */}
      <form onSubmit={handleSignupSubmit} className="space-y-3">
        {/* First Name & Last Name Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
              First Name
            </label>
            <div className="flex items-center px-3 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
              <input
                type="text"
                value={signupFirstName}
                onChange={(e) => setSignupFirstName(e.target.value)}
                placeholder="Raj"
                className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
              Last Name
            </label>
            <div className="flex items-center px-3 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
              <input
                type="text"
                value={signupLastName}
                onChange={(e) => setSignupLastName(e.target.value)}
                placeholder="Sarkar"
                className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
            Email
          </label>
          <div className="flex items-center px-3 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
            <input
              type="email"
              value={signupEmail}
              onChange={(e) => setSignupEmail(e.target.value)}
              placeholder="sarkarraj0766@gmail.com"
              className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
            />
          </div>
        </div>

        {/* Birth of date */}
        <div>
          <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
            Birth of date
          </label>
          <div className="flex items-center justify-between px-3 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
            <input
              type="text"
              value={signupDob}
              onChange={(e) => setSignupDob(e.target.value)}
              placeholder="15/06/2000"
              className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
            />
            <Calendar className="w-4 h-4 text-zinc-400 shrink-0 ml-1.5" />
          </div>
        </div>

        {/* Phone number with country code */}
        <div>
          <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
            Phone Number
          </label>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 px-2.5 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 text-[11px] font-bold shrink-0">
              <span>🇺🇸</span>
              <span>{signupPhoneCode}</span>
              <ChevronDown className="w-3 h-3 text-zinc-400" />
            </div>
            <div className="flex-1 flex items-center px-3 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
              <input
                type="text"
                value={signupPhone}
                onChange={(e) => setSignupPhone(e.target.value)}
                placeholder="(454) 726-0592"
                className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Set Password */}
        <div>
          <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1 block">
            Set Password
          </label>
          <div className="flex items-center px-3 py-2.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80">
            <input
              type={showSignupPassword ? "text" : "password"}
              value={signupPassword}
              onChange={(e) => setSignupPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-transparent border-none outline-none text-xs font-semibold text-zinc-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setShowSignupPassword(!showSignupPassword)}
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              {showSignupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Main Lime Green Sign Up Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-full bg-[#cbf528] hover:bg-[#b8e01d] text-zinc-950 font-black text-xs tracking-wide transition-all shadow-md cursor-pointer mt-1 active:scale-98"
        >
          {isLoading ? "Creating Account..." : "Sign Up"}
        </button>
      </form>
    </div>
  );

  // Screen 3 Layout Content
  const renderScreen3Content = () => (
    <div className="p-6 space-y-5">
      {/* Back Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveScreen("screen-1")}
          className="p-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
          Verification
        </h3>
        <div className="w-7 h-7" />
      </div>

      {/* Center Graphic Badge */}
      <div className="flex flex-col items-center justify-center pt-2">
        <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center p-2.5 relative shadow-inner">
          <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white shadow-md">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-[#121316] flex items-center justify-center text-white text-[9px]">
            ✓
          </div>
        </div>

        <div className="text-center mt-3 space-y-1">
          <h2 className="text-xl font-black text-zinc-900 dark:text-white">
            Verification code
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium max-w-xs mx-auto">
            Enter the verification code we've sent to your{" "}
            <span className="font-bold text-zinc-800 dark:text-zinc-200">{signupEmail || loginEmail}</span>
          </p>
        </div>
      </div>

      {/* 4 Pin Code Inputs */}
      <div className="flex items-center justify-center space-x-2.5 py-2">
        {[0, 1, 2, 3].map((idx) => (
          <input
            key={idx}
            id={`otp-box-${idx}`}
            type="text"
            maxLength={1}
            value={otpCode[idx]}
            onChange={(e) => handleOtpInputChange(idx, e.target.value)}
            className={`w-11 h-13 rounded-full text-center text-lg font-black transition-all outline-none border ${
              otpCode[idx]
                ? "bg-purple-500 text-white border-purple-500 shadow-md scale-105"
                : "bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:border-purple-500"
            }`}
          />
        ))}
      </div>

      {/* Confirm Lime Green Button */}
      <button
        type="button"
        onClick={handleVerifyOtp}
        disabled={isLoading}
        className="w-full py-3.5 rounded-full bg-[#cbf528] hover:bg-[#b8e01d] text-zinc-950 font-black text-xs tracking-wide transition-all shadow-md active:scale-98 cursor-pointer"
      >
        {isLoading ? "Verifying..." : "Confirm"}
      </button>

      {/* Bottom Resend Link */}
      <div className="text-center pt-1">
        <p className="text-[11px] text-zinc-500 font-medium">
          Didn't receive the code?{" "}
          <button
            type="button"
            onClick={() => setNotification("A new verification code has been dispatched!")}
            className="font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
          >
            Resend
          </button>
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-lg overflow-y-auto">
      <div className="w-full max-w-6xl my-auto flex flex-col items-center">
        
        {/* Emulator Control Bar */}
        <div className="w-full mb-3 p-2 rounded-2xl bg-zinc-900/95 border border-zinc-800 text-white shadow-2xl flex flex-wrap items-center justify-between gap-2">
          {/* View Mode & Step Selector */}
          <div className="flex items-center space-x-2">
            <div className="flex p-1 rounded-xl bg-zinc-800 border border-zinc-700">
              <button
                onClick={() => setViewMode("interactive")}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  viewMode === "interactive"
                    ? "bg-[#cbf528] text-zinc-950 shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Interactive Emulator</span>
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#cbf528] text-zinc-950 shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>3-Screen Overview</span>
              </button>
            </div>

            {viewMode === "interactive" && (
              <div className="hidden sm:flex items-center space-x-1 bg-zinc-800/80 p-1 rounded-xl border border-zinc-700/60 text-xs font-bold">
                <button
                  onClick={() => setActiveScreen("screen-1")}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeScreen === "screen-1" ? "bg-white/20 text-white font-extrabold" : "text-zinc-400"
                  }`}
                >
                  1. Login
                </button>
                <button
                  onClick={() => setActiveScreen("screen-2")}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeScreen === "screen-2" ? "bg-white/20 text-white font-extrabold" : "text-zinc-400"
                  }`}
                >
                  2. Sign Up
                </button>
                <button
                  onClick={() => setActiveScreen("screen-3")}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeScreen === "screen-3" ? "bg-white/20 text-white font-extrabold" : "text-zinc-400"
                  }`}
                >
                  3. Verification
                </button>
                <button
                  onClick={() => setActiveScreen("screen-4")}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    activeScreen === "screen-4" ? "bg-white/20 text-white font-extrabold" : "text-zinc-400"
                  }`}
                >
                  4. Topics
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-bold text-zinc-400 bg-zinc-800/60 px-2.5 py-1 rounded-full border border-zinc-700/50">
              iOS 18 Emulator
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors cursor-pointer"
              title="Close Emulator"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* INTERACTIVE SINGLE PHONE VIEW */}
        {viewMode === "interactive" ? (
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-[42px] border-4 border-zinc-700/80 shadow-2xl overflow-hidden relative bg-white dark:bg-[#121316] text-zinc-900 dark:text-white"
          >
            {renderPhoneStatusBar()}

            {activeScreen === "screen-1" && renderScreen1Content()}
            {activeScreen === "screen-2" && renderScreen2Content()}
            {activeScreen === "screen-3" && renderScreen3Content()}
            
            {/* Screen 4: Topics */}
            {activeScreen === "screen-4" && (
              <div className="p-6 space-y-4">
                <div className="text-center space-y-1">
                  <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-[#cbf528]/20 text-zinc-900 dark:text-[#cbf528] text-xs font-black mb-1 border border-[#cbf528]/30">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Personal Cinema Feed</span>
                  </div>
                  <h2 className="text-2xl font-black text-zinc-900 dark:text-white">
                    Select Topics
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    Pick favorite categories to customize news feed
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                  {TOPIC_OPTIONS.map((topic) => {
                    const isSelected = selectedTopicIds.includes(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => toggleTopic(topic.id)}
                        className={`p-2.5 rounded-2xl border text-left transition-all relative flex items-start space-x-2.5 cursor-pointer ${
                          isSelected
                            ? "bg-[#cbf528]/15 border-[#cbf528] text-zinc-900 dark:text-white shadow-sm ring-1 ring-[#cbf528]/50"
                            : "bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
                        }`}
                      >
                        <span className="text-lg shrink-0">{topic.icon}</span>
                        <div className="flex-1 min-w-0 pr-2">
                          <p className="text-xs font-extrabold truncate">{topic.name}</p>
                          <p className="text-[9px] text-zinc-500 dark:text-zinc-400 truncate">{topic.description}</p>
                        </div>
                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-[#cbf528] text-zinc-950 font-black flex items-center justify-center shrink-0 text-[10px]">
                            ✓
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleFinishAll}
                  className="w-full py-3.5 rounded-full bg-[#cbf528] hover:bg-[#b8e01d] text-zinc-950 font-black text-xs tracking-wide transition-all shadow-md flex items-center justify-center space-x-2 cursor-pointer mt-2"
                >
                  <span>Launch Application Feed</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Bottom Phone Bar */}
            <div className="pb-3 flex justify-center">
              <div className="w-32 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />
            </div>
          </motion.div>
        ) : (
          /* 3-SCREEN OVERVIEW GRID MODE (MATCHES THE MOCKUP IMAGE PERFECTLY) */
          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-5 max-h-[80vh] overflow-y-auto p-2">
            
            {/* Phone Mockup 1: Welcome Back */}
            <div className="rounded-[36px] border-4 border-zinc-700/80 bg-white dark:bg-[#121316] text-zinc-900 dark:text-white shadow-xl overflow-hidden relative flex flex-col justify-between">
              <div>
                {renderPhoneStatusBar()}
                {renderScreen1Content()}
              </div>
              <div className="pb-3 flex justify-center">
                <div className="w-28 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />
              </div>
            </div>

            {/* Phone Mockup 2: Get Started Now */}
            <div className="rounded-[36px] border-4 border-zinc-700/80 bg-white dark:bg-[#121316] text-zinc-900 dark:text-white shadow-xl overflow-hidden relative flex flex-col justify-between">
              <div>
                {renderPhoneStatusBar()}
                {renderScreen2Content()}
              </div>
              <div className="pb-3 flex justify-center">
                <div className="w-28 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />
              </div>
            </div>

            {/* Phone Mockup 3: Verification */}
            <div className="rounded-[36px] border-4 border-zinc-700/80 bg-white dark:bg-[#121316] text-zinc-900 dark:text-white shadow-xl overflow-hidden relative flex flex-col justify-between">
              <div>
                {renderPhoneStatusBar()}
                {renderScreen3Content()}
              </div>
              <div className="pb-3 flex justify-center">
                <div className="w-28 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />
              </div>
            </div>

          </div>
        )}

        {/* Toast Notification */}
        {notification && (
          <div className="mt-3 p-2.5 bg-zinc-900 text-white text-xs font-bold text-center border border-zinc-800 rounded-xl shadow-lg flex items-center justify-between px-4 w-full max-w-md">
            <span>{notification}</span>
            <button onClick={() => setNotification(null)} className="text-zinc-400 hover:text-white ml-2">✕</button>
          </div>
        )}

      </div>
    </div>
  );
};
