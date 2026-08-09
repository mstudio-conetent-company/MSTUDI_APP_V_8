import React from "react";
import { ThemeConfig } from "../types";
import { PALETTES } from "../utils/theme";
import { Home, Compass, User, Film, LayoutDashboard } from "lucide-react";
import { motion } from "motion/react";

export type NavTab = "home" | "reels" | "explore" | "profile";

interface Props {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  themeConfig: ThemeConfig;
  isVisible: boolean;
  savedCount?: number;
}

export const BottomNavBar: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  themeConfig,
  isVisible
}) => {
  if (!isVisible) return null;

  const tabs: { id: NavTab; icon: React.FC<{ className?: string }>; label: string }[] = [
    { id: "home", icon: Home, label: "Home" },
    { id: "reels", icon: Film, label: "Reels" },
    { id: "explore", icon: Compass, label: "Explore" },
    { id: "profile", icon: User, label: "Profile" }
  ];

  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      transition={{ type: "spring", stiffness: 350, damping: 28 }}
      className="absolute bottom-0 left-0 right-0 w-full z-40 bg-black/95 backdrop-blur-xl text-white transition-colors"
    >
      <div className="flex items-center justify-around max-w-md mx-auto py-3 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center py-2 transition-all active:scale-95 relative cursor-pointer ${
                isActive
                  ? "text-white scale-110"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon
                className={`w-6 h-6 transition-all ${
                  isActive
                    ? "text-white stroke-[2.5] drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
                    : "text-zinc-400 stroke-[1.8]"
                }`}
              />
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};

