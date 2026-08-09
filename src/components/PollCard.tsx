import React, { useState } from "react";
import { ThemeConfig } from "../types";
import { Vote, CheckCircle2, Share2, Sparkles, BarChart2, Radio, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface DevPollItem {
  id: string;
  question: string;
  category: string;
  badge?: string;
  totalVotes?: number;
  options: {
    id: string;
    text: string;
    votes: number;
  }[];
  userVotedOptionId?: string;
}

interface PollCardProps {
  poll: DevPollItem;
  userId?: string;
  userVotedOptionId?: string;
  themeConfig?: ThemeConfig;
  onOpenShare?: (poll: DevPollItem) => void;
  isActive?: boolean;
}

export const PollCard: React.FC<PollCardProps> = ({
  poll,
  userId = "guest_user",
  userVotedOptionId,
  themeConfig,
  onOpenShare,
  isActive = true
}) => {
  const isDark = themeConfig ? themeConfig.darkMode : true;
  const [localVotedId, setLocalVotedId] = useState<string | undefined>(
    userVotedOptionId || poll.userVotedOptionId
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [votedNotice, setVotedNotice] = useState(false);

  // Derive total votes and option breakdown
  const currentVotedId = userVotedOptionId || localVotedId;
  const totalVotes = poll.totalVotes || poll.options.reduce((sum, o) => sum + o.votes, 0);

  const handleVote = async (optionId: string) => {
    if (isSubmitting) return;
    setLocalVotedId(optionId);
    setVotedNotice(true);
    setTimeout(() => setVotedNotice(false), 2500);
  };

  // Option color palettes for vibrant visual hierarchy
  const optionThemes = [
    {
      bg: "bg-teal-500/10 hover:bg-teal-500/20 border-teal-500/30",
      selectedBg: "bg-teal-500/25 border-teal-400 ring-2 ring-teal-400/40",
      bar: "bg-gradient-to-r from-teal-500/60 to-cyan-400/70",
      text: "text-teal-300",
      badge: "bg-teal-400 text-black",
    },
    {
      bg: "bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/30",
      selectedBg: "bg-purple-500/25 border-purple-400 ring-2 ring-purple-400/40",
      bar: "bg-gradient-to-r from-purple-500/60 to-indigo-400/70",
      text: "text-purple-300",
      badge: "bg-purple-400 text-black",
    },
    {
      bg: "bg-pink-500/10 hover:bg-pink-500/20 border-pink-500/30",
      selectedBg: "bg-pink-500/25 border-pink-400 ring-2 ring-pink-400/40",
      bar: "bg-gradient-to-r from-pink-500/60 to-rose-400/70",
      text: "text-pink-300",
      badge: "bg-pink-400 text-black",
    },
    {
      bg: "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30",
      selectedBg: "bg-amber-500/25 border-amber-400 ring-2 ring-amber-400/40",
      bar: "bg-gradient-to-r from-amber-500/60 to-orange-400/70",
      text: "text-amber-300",
      badge: "bg-amber-400 text-black",
    },
  ];

  return (
    <div
      id={`poll-card-${poll.id}`}
      className="w-full h-full max-w-md mx-auto rounded-[15px] bg-gradient-to-br from-slate-950 via-indigo-950/80 to-purple-950/90 border border-indigo-500/30 shadow-[0_0_40px_rgba(99,102,241,0.15)] overflow-hidden flex flex-col justify-between p-6 sm:p-7 relative select-none"
    >
      {/* Decorative Ambient Background Glow Blobs */}
      <div className="absolute -top-16 -left-16 w-36 h-36 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-fuchsia-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* ---------------- TOP MINIMAL HEADER & CATEGORY / SHARE ---------------- */}
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-cyan-400 to-teal-400 text-zinc-950 shadow-md flex items-center space-x-1">
              <Vote className="w-3 h-3 stroke-[2.5]" />
              <span>LIVE POLL</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <span className="flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-extrabold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>VOTING</span>
            </span>
            {onOpenShare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenShare(poll);
                }}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer"
                title="Share Poll"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* ---------------- CENTERED POLL QUESTION ---------------- */}
        <div className="my-3 sm:my-5">
          <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white text-center leading-snug tracking-tight drop-shadow-sm">
            {poll.question}
          </h2>
        </div>

        {/* ---------------- PILL OPTIONS LIST ---------------- */}
        <div className="space-y-3 sm:space-y-3.5 my-4">
          {poll.options.map((option, idx) => {
            const isSelected = currentVotedId === option.id;
            const votesCount = option.votes + (isSelected && !poll.options.find(o => o.id === option.id && o.votes > 0) ? 1 : 0);
            const displayTotal = totalVotes + (currentVotedId && !poll.userVotedOptionId ? 1 : 0);
            const percentage = displayTotal > 0 ? Math.round((votesCount / displayTotal) * 100) : 0;
            const theme = optionThemes[idx % optionThemes.length];

            return (
              <button
                key={option.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleVote(option.id);
                }}
                disabled={isSubmitting}
                className={`relative w-full h-12 sm:h-13 px-4 sm:px-5 rounded-2xl text-left overflow-hidden border transition-all duration-200 flex items-center justify-between group active:scale-[0.99] cursor-pointer ${
                  isSelected
                    ? theme.selectedBg
                    : theme.bg
                }`}
              >
                {/* Smooth Animated Colorful Vote Percentage Fill */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className={`absolute inset-y-0 left-0 pointer-events-none rounded-2xl ${
                    isSelected ? theme.bar : `${theme.bar} opacity-40`
                  }`}
                />

                {/* Option Text */}
                <div className="relative z-10 flex items-center space-x-2.5 min-w-0 pr-2">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                    isSelected
                      ? "bg-white text-zinc-950 border-white shadow-sm"
                      : "border-white/30 bg-black/20 text-white/70"
                  }`}>
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <span className="text-[10px] font-black">{idx + 1}</span>
                    )}
                  </div>
                  <span className={`truncate text-sm sm:text-base font-bold text-white tracking-wide ${
                    isSelected ? "text-white font-black" : "text-zinc-100"
                  }`}>
                    {option.text}
                  </span>
                </div>

                {/* Option Percentage */}
                <div className="relative z-10 flex items-center space-x-1.5 shrink-0 ml-2">
                  <span className={`text-sm sm:text-base font-extrabold tracking-wide ${
                    isSelected ? "text-white" : theme.text
                  }`}>
                    {percentage}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------------- FOOTER: ACTIVE POLL & TOTAL VOTES ---------------- */}
      <div className="pt-4 border-t border-indigo-500/20 mt-2 relative z-10">
        <AnimatePresence>
          {votedNotice && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="mb-3 px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-extrabold flex items-center space-x-2 shadow-lg"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Vote recorded live!</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-indigo-200/80">
          <span className="flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Interactive Fan Voting</span>
          </span>
          <span className="font-extrabold text-white bg-indigo-500/30 px-2.5 py-1 rounded-full border border-indigo-400/30">
            {totalVotes.toLocaleString()} votes
          </span>
        </div>
      </div>
    </div>
  );
};
