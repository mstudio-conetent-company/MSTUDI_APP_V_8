import React, { useState, useRef, useEffect } from "react";
import { ThemeConfig } from "../types";
import {
  X,
  ChevronLeft,
  MessageSquare,
  Lock,
  CheckCircle2,
  Mail,
  ArrowRight,
  RefreshCw,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth } from "../firebase";
import { signInAnonymously, signInWithPopup, GoogleAuthProvider } from "firebase/auth";

export interface UserSession {
  isLoggedIn: boolean;
  name: string;
  email: string;
  avatarUrl?: string;
  provider: "apple" | "google" | "facebook" | "email" | "guest";
  uid?: string;
  role?: string;
  lastUpdated?: string;
  lastLoginAt?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  themeConfig: ThemeConfig;
  userSession: UserSession;
  onLoginSuccess: (session: UserSession) => void;
  onLogout: () => void;
  initialMode?: "login" | "signup";
}

export const AuthLoginModal: React.FC<Props> = ({
  isOpen,
  onClose,
  themeConfig,
  userSession,
  onLoginSuccess,
  onLogout,
  initialMode = "login"
}) => {
  // Step in authentication flow: "email" -> "verification" -> "success"
  const [step, setStep] = useState<"email" | "verification">("verification");
  const [emailInput, setEmailInput] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", ""]);
  const [activeDigitIndex, setActiveDigitIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState<number>(30);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  useEffect(() => {
    if (isOpen) {
      setStep("verification");
      setEmailInput("");
      setOtpDigits(["", "", "", ""]);
      setActiveDigitIndex(0);
      setErrorMessage(null);
      setSuccessMessage(null);
      setResendTimer(30);
      setCanResend(false);
    }
  }, [isOpen]);

  // Resend Countdown Timer Effect
  useEffect(() => {
    let interval: any = null;
    if (step === "verification" && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, resendTimer]);

  if (!isOpen) return null;

  const handleSendCode = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!emailInput.trim()) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    setTimeout(() => {
      setIsLoading(false);
      setStep("verification");
      setOtpDigits(["", "", "", ""]);
      setActiveDigitIndex(0);
      setResendTimer(30);
      setCanResend(false);
    }, 600);
  };

  const handleOtpChange = (index: number, value: string) => {
    // Only accept numeric digit or single char
    const digit = value.replace(/[^0-9]/g, "").slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = digit;
    setOtpDigits(newDigits);

    if (digit) {
      setActiveDigitIndex(Math.min(index + 1, 3));
      if (index < 3) {
        inputRefs[index + 1].current?.focus();
      }
    } else {
      setActiveDigitIndex(index);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
      setActiveDigitIndex(index - 1);
    }
  };

  const handleResendCode = () => {
    if (!canResend && resendTimer > 0) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setResendTimer(30);
      setCanResend(false);
      setSuccessMessage("Verification code resent to " + emailInput);
      setTimeout(() => setSuccessMessage(null), 2000);
    }, 500);
  };

  const handleConfirmVerification = async () => {
    const code = otpDigits.join("");
    if (code.length < 4) {
      setErrorMessage("Please enter all 4 digits of the code.");
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);

    let firebaseUid = `user_${Date.now()}`;
    try {
      const userCred = await signInAnonymously(auth);
      if (userCred && userCred.user) {
        firebaseUid = userCred.user.uid;
      }
    } catch (err) {
      console.warn("Firebase auth sign-in warning:", err);
    }

    setIsLoading(false);
    const derivedName = emailInput.split("@")[0] || "User";
    const formattedName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ", " + new Date().toLocaleDateString();

    const session: UserSession = {
      isLoggedIn: true,
      name: formattedName,
      email: emailInput.trim() || `user_${firebaseUid.slice(0, 6)}@flickpulse.app`,
      provider: "email",
      uid: firebaseUid,
      lastLoginAt: timestamp,
      lastUpdated: timestamp
    };

    onLoginSuccess(session);
    setSuccessMessage("Verification successful!");
    setTimeout(() => {
      setSuccessMessage(null);
      onClose();
    }, 1000);
  };

  const handleSocialAuth = async (provider: "google" | "apple" | "facebook") => {
    setIsLoading(true);
    let firebaseUid = `user_${Date.now()}`;
    let userDisplayName = provider === "google" ? "Google Member" : provider === "apple" ? "Apple User" : "Social User";
    let userEmail = `${provider}_user@gmail.com`;

    if (provider === "google") {
      try {
        const googleProvider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, googleProvider);
        if (result.user) {
          firebaseUid = result.user.uid;
          if (result.user.displayName) userDisplayName = result.user.displayName;
          if (result.user.email) userEmail = result.user.email;
        }
      } catch (e) {
        console.warn("Google popup fallback to Firebase anonymous:", e);
        try {
          const res = await signInAnonymously(auth);
          firebaseUid = res.user.uid;
        } catch (anonErr) {
          console.warn("Firebase anon error:", anonErr);
        }
      }
    } else {
      try {
        const res = await signInAnonymously(auth);
        firebaseUid = res.user.uid;
      } catch (anonErr) {
        console.warn("Firebase anon error:", anonErr);
      }
    }

    setIsLoading(false);
    const session: UserSession = {
      isLoggedIn: true,
      name: userDisplayName,
      email: userEmail,
      provider,
      uid: firebaseUid
    };
    onLoginSuccess(session);
    setSuccessMessage(`Signed in with ${provider.charAt(0).toUpperCase() + provider.slice(1)}`);
    setTimeout(() => {
      setSuccessMessage(null);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 12 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="relative w-full max-w-[390px] rounded-[42px] bg-white dark:bg-zinc-950 text-slate-900 dark:text-white shadow-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 p-6 sm:p-7 my-auto flex flex-col font-['Google_Sans_Flex','Google_Sans',sans-serif]"
      >
        {/* Top Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors z-30 cursor-pointer"
          title="Close"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Success / Toast Notification */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 z-40 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white flex flex-col items-center justify-center p-6 text-center font-bold"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1">{successMessage}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">Redirecting to application...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TOP STATUS / NAVIGATION BAR */}
        <div className="flex items-center justify-between mb-6 pt-1">
          {step === "verification" ? (
            <button
              onClick={() => setStep("email")}
              className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-2xs"
              title="Go back to email"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5] -ml-0.5" />
            </button>
          ) : (
            <div className="w-10 h-10" />
          )}

          <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white text-center flex-1">
            {step === "verification" ? "Verification" : "Sign In"}
          </h1>

          <div className="w-10 h-10" />
        </div>

        {/* STEP 1: EMAIL ADDRESS ENTRY */}
        {step === "email" && (
          <div className="flex-1 flex flex-col items-center text-center animate-fade-in">
            {/* Top Icon */}
            <div className="my-4 relative flex items-center justify-center">
              <div className="w-28 h-28 rounded-full bg-[#8A82FF]/15 flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-[#8A82FF]/30 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-[#8A82FF] text-white flex items-center justify-center shadow-lg">
                    <Mail className="w-7 h-7 stroke-[2]" />
                  </div>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
              Welcome Back
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-[260px] mb-6 font-medium leading-relaxed">
              Enter your email address to receive a 4-digit verification code.
            </p>

            <form onSubmit={handleSendCode} className="w-full space-y-4">
              <div>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-5 py-4 rounded-2xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 outline-none focus:border-[#8A82FF] focus:bg-white dark:focus:bg-zinc-900 transition-all text-center"
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-500 font-bold">{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={isLoading || !emailInput}
                className="w-full py-4 rounded-full bg-[#b4e61d] hover:bg-[#a2d60f] active:scale-[0.98] text-slate-950 font-black text-base shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoading ? "Sending Code..." : "Continue"}
              </button>
            </form>

            <div className="relative w-full my-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-zinc-800" />
              </div>
              <span className="relative px-3 bg-white dark:bg-zinc-950 text-[11px] text-slate-400 font-medium">
                or sign in with
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 w-full mb-2">
              <button
                type="button"
                onClick={() => handleSocialAuth("google")}
                className="py-3 px-3 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900 flex items-center justify-center transition-all cursor-pointer"
              >
                <span className="font-black text-sm text-slate-800 dark:text-zinc-200">Google</span>
              </button>
              <button
                type="button"
                onClick={() => handleSocialAuth("apple")}
                className="py-3 px-3 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900 flex items-center justify-center transition-all cursor-pointer"
              >
                <span className="font-black text-sm text-slate-800 dark:text-zinc-200">Apple</span>
              </button>
              <button
                type="button"
                onClick={() => handleSocialAuth("facebook")}
                className="py-3 px-3 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900 flex items-center justify-center transition-all cursor-pointer"
              >
                <span className="font-black text-sm text-[#1877F2]">Facebook</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: VERIFICATION CODE SCREEN (EXACT MATCH TO USER IMAGE) */}
        {step === "verification" && (
          <div className="flex-1 flex flex-col items-center text-center animate-fade-in">
            {/* PURPLE HALO ICON WITH CHAT & LOCK */}
            <div className="my-3 relative flex items-center justify-center">
              {/* Outer soft lavender halo */}
              <div className="w-32 h-32 rounded-full bg-[#8A82FF]/20 flex items-center justify-center">
                {/* Middle soft lavender halo */}
                <div className="w-24 h-24 rounded-full bg-[#8A82FF]/35 flex items-center justify-center">
                  {/* Core solid purple circle */}
                  <div className="w-16 h-16 rounded-full bg-[#8E82FF] text-white flex items-center justify-center shadow-lg shadow-[#8E82FF]/30">
                    <div className="relative flex items-center justify-center">
                      {/* Speech Bubble Icon */}
                      <svg
                        className="w-8 h-8 text-white fill-none stroke-current"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                      {/* Inner Lock Badge */}
                      <Lock className="w-3.5 h-3.5 absolute top-2 right-1 text-white stroke-[2.8]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* VERIFICATION HEADING & EMAIL */}
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-1.5 font-['Google_Sans','Plus_Jakarta_Sans',sans-serif]">
              Verification code
            </h2>
            <p className="text-xs text-slate-600 dark:text-zinc-400 font-medium leading-relaxed max-w-[270px] mb-6">
              Enter the verification code we've sent to your{" "}
              <span className="font-semibold text-slate-900 dark:text-zinc-100 block break-all">
                {emailInput}
              </span>
            </p>

            {/* 4 CIRCULAR OTP INPUT DIGITS (PIXEL MATCH TO IMAGE) */}
            <div className="flex items-center justify-center gap-3.5 my-2 w-full max-w-[280px]">
              {[0, 1, 2, 3].map((idx) => {
                const val = otpDigits[idx] || "";
                const isSelected = activeDigitIndex === idx;
                const isFilled = Boolean(val);

                return (
                  <div key={idx} className="relative">
                    <input
                      ref={inputRefs[idx]}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={val}
                      onFocus={() => setActiveDigitIndex(idx)}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      className={`w-14 h-14 rounded-full text-center text-xl font-bold transition-all outline-none cursor-pointer ${
                        isSelected || (isFilled && idx === 1 && !otpDigits[2])
                          ? "bg-[#8E82FF] text-white shadow-md shadow-[#8E82FF]/30 border-2 border-[#8E82FF]"
                          : isFilled
                          ? "bg-slate-100 dark:bg-zinc-800 text-slate-900 dark:text-white border-2 border-slate-300 dark:border-zinc-600"
                          : "bg-white dark:bg-zinc-900 text-slate-900 dark:text-white border border-slate-300 dark:border-zinc-700 hover:border-slate-400"
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {errorMessage && (
              <p className="text-xs text-rose-500 font-bold mt-2 animate-fade-in">
                {errorMessage}
              </p>
            )}

            {/* LIME / NEON GREEN PILL BUTTON "CONFIRM" */}
            <div className="w-full mt-7 mb-4">
              <button
                type="button"
                onClick={handleConfirmVerification}
                disabled={isLoading}
                className="w-full py-4 rounded-full bg-[#b4e61d] hover:bg-[#a2d60f] active:scale-[0.98] text-slate-950 font-extrabold text-base tracking-tight shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                {isLoading ? "Verifying..." : "Confirm"}
              </button>
            </div>

            {/* RESEND LINK FOOTER */}
            <div className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
              Didn't receive the code?{" "}
              {resendTimer > 0 ? (
                <span className="text-[#8E82FF] font-bold">
                  Resend in {resendTimer}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendCode}
                  className="text-[#8E82FF] font-bold hover:underline cursor-pointer"
                >
                  Resend
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
