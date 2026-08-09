import React from "react";
import { ThemeConfig, NewsCategory, MenuCategoryItem } from "../types";
import { Settings, Moon, Sun, Bell, BellOff, Sparkles, Film } from "lucide-react";

interface Props {
  themeConfig: ThemeConfig;
  selectedCategory?: NewsCategory;
  onSelectCategory?: (category: NewsCategory) => void;
  activeCategories?: MenuCategoryItem[];
  onResetFeed?: () => void;
  onToggleDeviceFrame?: () => void;
  notificationsEnabled?: boolean;
  onOpenSettings?: () => void;
  onToggleDarkMode?: () => void;
  onOpenAuthModal?: () => void;
}

export const MaterialTopAppBar: React.FC<Props> = ({
  themeConfig,
  notificationsEnabled = true,
  onOpenSettings,
  onToggleDarkMode,
  onOpenAuthModal
}) => {
  return (
    <header
      id="material-top-app-bar"
      className="w-full px-4 py-2 flex items-center justify-between bg-black text-white border-0 z-40 select-none"
    >
      {/* Top Header Controls (Logo removed per user request) */}
      <div className="flex items-center space-x-2.5">
      </div>

      {/* Right Top Controls Area */}
      <div className="flex items-center space-x-2">
        {/* Settings Icon Button in Right Top Corner */}
        {onOpenSettings && (
          <button
            id="top-right-settings-btn"
            onClick={onOpenSettings}
            className="p-1.5 transition-all flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95"
            title="Settings"
            aria-label="Open Settings"
          >
            <Settings className="w-5 h-5 text-white animate-spin-slow" />
          </button>
        )}
      </div>
    </header>
  );
};
