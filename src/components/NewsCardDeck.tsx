import React, { useState } from "react";
import { Article, ThemeConfig } from "../types";
import { NewsCard } from "./NewsCard";
import { NewsFeedSkeleton } from "./NewsFeedSkeleton";
import { motion, AnimatePresence, PanInfo } from "motion/react";
import { Layers, RefreshCw, CheckCircle2, ArrowDown } from "lucide-react";

interface Props {
  articles: Article[];
  selectedCategory?: string;
  onExpandArticle: (article: Article) => void;
  onToggleBookmark: (article: Article) => void;
  onOpenShare: (article: Article) => void;
  onTapBodyText?: () => void;
  themeConfig: ThemeConfig;
  onResetStack: () => void;
  isNavVisible?: boolean;
  isLoading?: boolean;
  hasNewPublishedStory?: boolean;
  onLoadNewStories?: () => void;
}

export const NewsCardDeck: React.FC<Props> = ({
  articles,
  selectedCategory,
  onExpandArticle,
  onToggleBookmark,
  onOpenShare,
  onTapBodyText,
  themeConfig,
  onResetStack,
  isNavVisible = true,
  isLoading = false,
  hasNewPublishedStory = false,
  onLoadNewStories
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<"up" | "down">("up");
  const [pullDistance, setPullDistance] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showRefreshToast, setShowRefreshToast] = useState(false);

  if (isLoading) {
    return (
      <div className="relative flex-1 w-full h-full flex flex-col items-center justify-center px-4 transition-all duration-300 overflow-hidden pt-1.5 pb-16">
        <NewsFeedSkeleton themeConfig={themeConfig} />
      </div>
    );
  }

  const displayArticles = (articles || []).slice(0, 10);
  const safeIndex = Math.max(0, Math.min(currentIndex, displayArticles ? displayArticles.length - 1 : 0));
  const activeArticle = displayArticles ? displayArticles[safeIndex] : undefined;
  const nextArticle = displayArticles && safeIndex < displayArticles.length - 1 ? displayArticles[safeIndex + 1] : null;
  const nextNextArticle = displayArticles && safeIndex < displayArticles.length - 2 ? displayArticles[safeIndex + 2] : null;

  if (!displayArticles || displayArticles.length === 0 || !activeArticle) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[400px] pb-20">
        <div className="p-4 rounded-full bg-zinc-800/20 text-[#1B4EF5] mb-3">
          <Layers className="w-10 h-10 animate-pulse" />
        </div>
        <h3 className="text-base font-bold text-zinc-100">No articles found in feed</h3>
        <p className="text-xs text-zinc-400 max-w-xs mt-1.5 mb-5 leading-relaxed">
          There is currently no published content available in your feed. Tap below to reload the latest stories.
        </p>
        <button
          onClick={onResetStack}
          className="px-5 py-2.5 rounded-full text-xs font-extrabold bg-[#1B4EF5] text-white flex items-center space-x-2 shadow-lg hover:bg-[#1640c9] transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reset Feed</span>
        </button>
      </div>
    );
  }

  const triggerRefresh = () => {
    setIsRefreshing(true);
    setPullDistance(0);
    if (onLoadNewStories) {
      onLoadNewStories();
    }
    setTimeout(() => {
      setIsRefreshing(false);
      setCurrentIndex(0);
      onResetStack();
      setShowRefreshToast(true);
      setTimeout(() => setShowRefreshToast(false), 3000);
    }, 1200);
  };

  const handleNext = () => {
    if (safeIndex < displayArticles.length - 1) {
      setSwipeDirection("up");
      setCurrentIndex(safeIndex + 1);
    }
  };

  const handlePrev = () => {
    if (safeIndex > 0) {
      setSwipeDirection("down");
      setCurrentIndex(safeIndex - 1);
    }
  };

  const handleDrag = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setDragY(info.offset.y);
    if (safeIndex === 0 && info.offset.y > 0 && !isRefreshing) {
      setPullDistance(Math.min(100, info.offset.y));
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 40;
    const velocityThreshold = 200;

    setDragY(0);

    if (safeIndex === 0 && (info.offset.y >= 45 || pullDistance >= 45) && !isRefreshing) {
      triggerRefresh();
      return;
    }

    setPullDistance(0);

    if (info.offset.y < -swipeThreshold || info.velocity.y < -velocityThreshold) {
      handleNext();
    } else if (info.offset.y > swipeThreshold || info.velocity.y > velocityThreshold) {
      handlePrev();
    }
  };

  const pullProgress = Math.min(1, pullDistance / 65);

  return (
    <div
      id="news-card-deck"
      className={`relative flex-1 w-full h-full flex flex-col items-center justify-center px-0 transition-all duration-300 overflow-hidden select-none pt-1.5 pb-16`}
    >
      {/* Pull-To-Refresh Indicator at Top */}
      <AnimatePresence>
        {(pullDistance > 10 || isRefreshing) && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            className="absolute top-3 z-40 px-3.5 py-1.5 rounded-full bg-zinc-900/90 text-[#1B4EF5] backdrop-blur-md border border-[#1B4EF5]/30 text-xs font-bold flex items-center space-x-2 shadow-xl"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#1B4EF5] ${isRefreshing ? "animate-spin" : ""}`}
              style={{
                transform: !isRefreshing ? `rotate(${pullProgress * 180}deg)` : undefined
              }}
            />
            <span>
              {isRefreshing
                ? "Fetching new stories..."
                : pullProgress >= 1
                ? "Release to refresh feed"
                : "Pull down to refresh"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification on Successful Feed Refresh */}
      <AnimatePresence>
        {showRefreshToast && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.9 }}
            className="absolute top-3 z-50 px-4 py-2 rounded-full bg-[#1B4EF5] text-white text-xs font-extrabold flex items-center space-x-2 shadow-2xl"
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>Feed updated with fresh cinema stories!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Small Action Button when a new story is published / available */}
      <AnimatePresence>
        {hasNewPublishedStory && pullDistance <= 10 && !isRefreshing && !showRefreshToast && (
          <motion.button
            initial={{ opacity: 0, y: -20, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.85 }}
            onClick={triggerRefresh}
            className="absolute top-3 z-50 px-3 py-1.5 rounded-full bg-white text-black text-[11px] font-extrabold flex items-center space-x-1.5 shadow-lg border border-zinc-300 cursor-pointer hover:bg-zinc-100 active:scale-95 transition-all"
          >
            <ArrowDown className="w-3 h-3 text-black" />
            <span>Drag & Load</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Container holding card stack with bottom nav bar clearance */}
      <div className="relative w-full max-w-md h-full flex-1 flex items-center justify-center overflow-hidden p-2 sm:p-3 border-0">
        {/* Under-Card Preview when actively swiping up towards Next Story */}
        {dragY < -5 && nextArticle && (
          <div
            className="absolute inset-2 sm:inset-3 z-10 pointer-events-none flex items-center justify-center overflow-hidden transition-all duration-75 ease-out"
            style={{
              opacity: Math.min(1, (Math.abs(dragY) / 160)),
              transform: `scale(${Math.min(1, 0.92 + (Math.abs(dragY) / 160) * 0.08)})`,
            }}
          >
            <div className="w-full h-full max-w-md shadow-2xl rounded-[15px] overflow-hidden border-0">
              <NewsCard
                article={nextArticle}
                onExpandArticle={() => {}}
                onToggleBookmark={() => {}}
                onOpenShare={() => {}}
                themeConfig={themeConfig}
                isActive={false}
              />
            </div>
          </div>
        )}

        {/* Background Preview Card when actively swiping down towards Previous Story */}
        {dragY > 5 && safeIndex > 0 && displayArticles[safeIndex - 1] && (
          <div
            className="absolute inset-2 sm:inset-3 z-10 pointer-events-none flex items-center justify-center overflow-hidden transition-all duration-75 ease-out"
            style={{
              opacity: Math.min(1, (Math.abs(dragY) / 160)),
              transform: `scale(${Math.min(1, 0.92 + (Math.abs(dragY) / 160) * 0.08)})`,
            }}
          >
            <div className="w-full h-full max-w-md shadow-2xl rounded-[15px] overflow-hidden border-0">
              <NewsCard
                article={displayArticles[safeIndex - 1]}
                onExpandArticle={() => {}}
                onToggleBookmark={() => {}}
                onOpenShare={() => {}}
                themeConfig={themeConfig}
                isActive={false}
              />
            </div>
          </div>
        )}

        {/* Layer 1: Foreground Active Card */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={activeArticle.id}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.65}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
            style={{
              scale: Math.max(0.92, 1 - Math.abs(dragY) / 2500),
            }}
            initial={
              swipeDirection === "up"
                ? { y: "100%", opacity: 0.3, scale: 0.88 }
                : { y: "-100%", opacity: 0.3, scale: 0.88 }
            }
            animate={{
              y: isRefreshing ? 20 : "0%",
              scale: 1,
              opacity: 1
            }}
            exit={
              swipeDirection === "up"
                ? { y: "-100%", opacity: 0.15, scale: 0.88 }
                : { y: "100%", opacity: 0.15, scale: 0.88 }
            }
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 28,
              mass: 0.7
            }}
            className="w-full h-full relative z-30 cursor-grab active:cursor-grabbing touch-none select-none"
          >
            <NewsCard
              article={activeArticle}
              onExpandArticle={onExpandArticle}
              onToggleBookmark={onToggleBookmark}
              onOpenShare={onOpenShare}
              onTapBodyText={onTapBodyText}
              themeConfig={themeConfig}
              isActive={true}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

