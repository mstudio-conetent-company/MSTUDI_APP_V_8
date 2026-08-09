import React, { useState } from "react";
import { PollData, ThemeConfig } from "../types";
import { PALETTES } from "../utils/theme";
import { CheckCircle2, BarChart2, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  poll: PollData;
  themeConfig: ThemeConfig;
  onVote?: (optionId: string) => void;
}

export const PollWidget: React.FC<Props> = ({ poll, themeConfig, onVote }) => {
  const [votedOptionId, setVotedOptionId] = useState<string | undefined>(poll.userVotedOptionId);
  const [optionVotes, setOptionVotes] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    poll.options.forEach((opt) => {
      map[opt.id] = opt.votes;
    });
    return map;
  });

  const totalVotes: number = (Object.values(optionVotes) as number[]).reduce(
    (a: number, b: number) => a + b,
    0
  );

  const handleSelectOption = (optionId: string) => {
    if (votedOptionId === optionId) return;

    setOptionVotes((prev) => {
      const next = { ...prev };
      if (votedOptionId) {
        next[votedOptionId] = Math.max(0, next[votedOptionId] - 1);
      }
      next[optionId] = (next[optionId] || 0) + 1;
      return next;
    });
    setVotedOptionId(optionId);
    if (onVote) {
      onVote(optionId);
    }
  };

  // Option bar color fills
  const optionColors = [
    { bar: "bg-gradient-to-r from-teal-500 to-cyan-400", border: "border-teal-500/50", text: "text-teal-400" },
    { bar: "bg-gradient-to-r from-purple-500 to-indigo-400", border: "border-purple-500/50", text: "text-purple-400" },
    { bar: "bg-gradient-to-r from-pink-500 to-rose-400", border: "border-pink-500/50", text: "text-pink-400" },
    { bar: "bg-gradient-to-r from-amber-500 to-orange-400", border: "border-amber-500/50", text: "text-amber-400" },
  ];

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`w-full my-3 p-4 rounded-2xl border transition-all shadow-lg ${
        themeConfig.darkMode
          ? "bg-gradient-to-b from-zinc-900/90 to-zinc-950/90 border-indigo-500/30 text-zinc-100 shadow-indigo-950/20"
          : "bg-gradient-to-b from-teal-50/80 to-cyan-50/50 border-teal-200 text-zinc-900 shadow-teal-900/10"
      }`}
    >
      {/* Poll Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 text-black text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
          <BarChart2 className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>LIVE POLL</span>
        </div>
        <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
          themeConfig.darkMode ? "bg-zinc-800 text-indigo-300" : "bg-white text-teal-700 shadow-xs"
        }`}>
          {totalVotes.toLocaleString()} votes
        </span>
      </div>

      {/* Poll Question */}
      <p className={`text-xs sm:text-sm font-extrabold mb-3 leading-snug ${themeConfig.darkMode ? "text-white" : "text-zinc-900"}`}>
        {poll.question}
      </p>

      {/* Options List */}
      <div className="space-y-2">
        {poll.options.map((opt, idx) => {
          const votes = optionVotes[opt.id] || 0;
          const percentage = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
          const isSelected = votedOptionId === opt.id;
          const color = optionColors[idx % optionColors.length];

          return (
            <button
              key={opt.id}
              onClick={() => handleSelectOption(opt.id)}
              className={`relative w-full p-2.5 rounded-xl text-left text-xs font-bold overflow-hidden border transition-all flex items-center justify-between cursor-pointer ${
                isSelected
                  ? `${color.border} text-white shadow-md ring-1 ring-teal-400/50`
                  : themeConfig.darkMode
                  ? "border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:border-zinc-700"
                  : "border-zinc-200 bg-white/90 text-zinc-800 hover:border-zinc-300 shadow-xs"
              }`}
            >
              {/* Progress Bar Fill on Vote */}
              {votedOptionId && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className={`absolute inset-y-0 left-0 pointer-events-none rounded-xl ${
                    isSelected ? `${color.bar} opacity-40` : "bg-zinc-500/20"
                  }`}
                />
              )}

              {/* Option Text & Checkmark */}
              <div className="relative z-10 flex items-center space-x-2 min-w-0 pr-2">
                {isSelected ? (
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                ) : (
                  <div className={`w-3.5 h-3.5 rounded-full border shrink-0 ${
                    themeConfig.darkMode ? "border-zinc-600" : "border-zinc-400"
                  }`} />
                )}
                <span className={`truncate ${
                  isSelected ? "font-black text-white" : themeConfig.darkMode ? "text-zinc-100" : "text-zinc-800"
                }`}>{opt.text}</span>
              </div>

              {/* Percentage Badge */}
              {votedOptionId && (
                <span className={`relative z-10 text-[11px] font-black ml-2 shrink-0 ${
                  isSelected ? "text-cyan-300" : themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600"
                }`}>
                  {percentage}%
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
