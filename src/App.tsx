import React, { useState, useEffect, useRef, useCallback } from "react";
import { NewsCategory, Article, TextHighlight, ThemeConfig } from "./types";
import { MOCK_ARTICLES } from "./data/mockNews";
import { MaterialTopAppBar } from "./components/MaterialTopAppBar";
import { NewsCardDeck } from "./components/NewsCardDeck";
import { ArticleReaderView } from "./components/ArticleReaderView";
import { MovieDetailView } from "./components/MovieDetailView";
import { FloatingBottomActionBar } from "./components/FloatingBottomActionBar";
import { AndroidStatusBar } from "./components/AndroidStatusBar";
import { AndroidNavigationBar } from "./components/AndroidNavigationBar";
import { GeminiSummaryModal } from "./components/GeminiSummaryModal";
import { ShareSheetModal } from "./components/ShareSheetModal";
import { ThemeSelectorModal } from "./components/ThemeSelectorModal";
import { SettingsModal } from "./components/SettingsModal";
import { SavedHighlightsModal } from "./components/SavedHighlightsModal";
import { AuthLoginModal, UserSession } from "./components/AuthLoginModal";
import { auth } from "./firebase";
import { signOut } from "firebase/auth";
import { OnboardingFlowModal } from "./components/OnboardingFlowModal";
import { BottomNavBar, NavTab } from "./components/BottomNavBar";
import { ExploreView } from "./components/ExploreView";
import { ProfileView } from "./components/ProfileView";
import { AdminDashboardView } from "./components/AdminDashboardView";
import { SavedView } from "./components/SavedView";
import { NewsReelsView } from "./components/NewsReelsView";
import { SplashScreen } from "./components/SplashScreen";
import { AnimatePresence, motion } from "motion/react";
import { MenuCategoryItem, INITIAL_MENU_CATEGORIES } from "./types";
import { applyPinSorting } from "./utils/pinning";

export default function App() {
  const [showSplash, setShowSplash] = useState(false);
  // Application State
  const [articles, setArticles] = useState<Article[]>(MOCK_ARTICLES);
  const [activeCategories, setActiveCategories] = useState<MenuCategoryItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);

  // Navigation State
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [isNavVisible, setIsNavVisible] = useState(true);

  // Keep navigation visible permanently
  const resetAutoHideTimer = useCallback(() => {
    setIsNavVisible(true);
  }, []);

  const userInteractedRef = useRef(false);
  const [hasNewPublishedStory, setHasNewPublishedStory] = useState(false);

  // Screen touch trigger: reveals menus instantly or resets 3s timer on active touch
  const handleScreenTouch = useCallback(() => {
    userInteractedRef.current = true;
    resetAutoHideTimer();
  }, [resetAutoHideTimer]);

  // Ensure navigation is visible on activeTab changes
  useEffect(() => {
    setIsNavVisible(true);
  }, [activeTab]);
  
  // User Auth Session & Onboarding State
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "staff">("login");
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [userSession, setUserSession] = useState<UserSession>(() => {
    try {
      const saved = localStorage.getItem("flickmeter_user_session");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return {
      isLoggedIn: false,
      name: "Guest User",
      email: "guest@flickpulse.app",
      provider: "guest"
    };
  });
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(() => !userSession.isLoggedIn);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Firebase signout error:", e);
    }
    setUserSession({
      isLoggedIn: false,
      name: "Cinema Fan",
      email: "member@flickpulse.app",
      provider: "guest"
    });
    try {
      localStorage.removeItem("flickmeter_user_session");
    } catch (e) {
      console.error(e);
    }
    setAuthModalMode("login");
    setAuthModalOpen(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem("flickmeter_user_session", JSON.stringify(userSession));
    } catch (e) {
      // ignore
    }
  }, [userSession]);

  const sanitizeArticleForFrontend = (a: Article): Article => ({
    ...a,
    title: a.title ? a.title.slice(0, 300) : "",
    excerpt: a.excerpt ? a.excerpt.slice(0, 300) : (a.summary ? a.summary.slice(0, 300) : ""),
    summary: a.summary ? a.summary.slice(0, 300) : (a.excerpt ? a.excerpt.slice(0, 300) : ""),
    subtitle: a.subtitle ? a.subtitle.slice(0, 300) : undefined,
    shortSummary: a.shortSummary ? a.shortSummary.slice(0, 300) : undefined,
    publisher: a.publisher || (a as any).authorName || (a.author && a.author.name) || "Photo Desk",
    author: a.author || {
      name: (a as any).authorName || a.publisher || "Photo Desk",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      role: "Photo Journalist"
    },
    publishedAt: a.publishedAt || (a as any).date || "Just now",
    galleryImages: a.galleryImages && a.galleryImages.length > 0 ? a.galleryImages : (a.imageUrl ? [a.imageUrl] : []),
    galleryCaptions: a.galleryCaptions || [],
  });

  const syncArticlesFeed = useCallback(async () => {
    try {
      let custom: Article[] = [];
      let backendArticles: Article[] = [];
      let deletedIds: string[] = [];

      const savedDeleted = localStorage.getItem("flickpulse_deleted_article_ids");
      if (savedDeleted) {
        const parsedDel = JSON.parse(savedDeleted);
        if (Array.isArray(parsedDel)) deletedIds = parsedDel;
      }

      const savedCustom = localStorage.getItem("flickpulse_published_articles");
      if (savedCustom) {
        const parsedCustom = JSON.parse(savedCustom);
        if (Array.isArray(parsedCustom)) custom = parsedCustom;
      }

      // First apply local custom immediately for zero UI delay
      const delSet = new Set(deletedIds);
      const initialCustomIds = new Set(custom.map((a: Article) => a.id));
      const initialRemainingMock = MOCK_ARTICLES.filter((m) => !initialCustomIds.has(m.id) && !delSet.has(m.id));
      const initialActiveCustom = custom.filter((a: Article) => !delSet.has(a.id));
      const initialCombined = applyPinSorting([...initialActiveCustom, ...initialRemainingMock]);
      setArticles(initialCombined.map(sanitizeArticleForFrontend));

      // Asynchronously fetch and merge backend articles from Express server API
      try {
        const res = await fetch("/api/articles");
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.articles)) {
            backendArticles = data.articles;
          }
        }
      } catch (err) {
        console.warn("Backend API sync fetch in App.tsx:", err);
      }

      // Merge backend + local custom articles (newer first)
      const mergedCustomMap = new Map<string, Article>();
      backendArticles.forEach((a) => {
        if (!delSet.has(a.id)) mergedCustomMap.set(a.id, a);
      });
      custom.forEach((a) => {
        if (!delSet.has(a.id)) mergedCustomMap.set(a.id, a);
      });

      const activeCustom = Array.from(mergedCustomMap.values());
      const customIds = new Set(activeCustom.map((a: Article) => a.id));
      const remainingMock = MOCK_ARTICLES.filter((m) => !customIds.has(m.id) && !delSet.has(m.id));
      const combined = applyPinSorting([...activeCustom, ...remainingMock]);

      setArticles(combined.map(sanitizeArticleForFrontend));
      return;
    } catch (e) {
      console.warn("Could not parse articles feed:", e);
    }
    setArticles(MOCK_ARTICLES.map(sanitizeArticleForFrontend));
  }, []);

  useEffect(() => {
    setIsLoadingFeed(true);
    syncArticlesFeed();
    const timer = setTimeout(() => {
      setIsLoadingFeed(false);
    }, 400);

    // If user opens the app and takes no action for 6 seconds, show the drag & load message for new stories
    const idlePromptTimer = setTimeout(() => {
      if (!userInteractedRef.current) {
        setHasNewPublishedStory(true);
      }
    }, 6000);

    const handleArticlesUpdate = () => {
      setHasNewPublishedStory(true);
      syncArticlesFeed();
    };

    window.addEventListener("flickpulse_articles_updated", handleArticlesUpdate);
    window.addEventListener("storage", handleArticlesUpdate);

    return () => {
      clearTimeout(timer);
      clearTimeout(idlePromptTimer);
      window.removeEventListener("flickpulse_articles_updated", handleArticlesUpdate);
      window.removeEventListener("storage", handleArticlesUpdate);
    };
  }, [syncArticlesFeed]);

  // Theme & Layout Settings
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>({
    palette: "teal",
    darkMode: true,
    useDeviceFrame: true,
    deviceModel: "pixel"
  });

  // Keep dark class synced on HTML element for Tailwind dark mode
  useEffect(() => {
    if (themeConfig.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [themeConfig.darkMode]);

  // Modal Views & Detailed Article State
  const [expandedArticle, setExpandedArticle] = useState<Article | null>(null);

  // Prevent gallery cards from opening detailed article reader page
  const handleOpenArticleDetail = (art: Article) => {
    if (art.cardType === "gallery" || art.cardType === "full_image" || (art.galleryImages && art.galleryImages.length > 1)) {
      return;
    }
    setExpandedArticle(art);
  };
  const [selectedText, setSelectedText] = useState<string | null>(null);
  const [paragraphIndex, setParagraphIndex] = useState<number | null>(null);
  const [highlights, setHighlights] = useState<TextHighlight[]>([]);

  // Dialog Modals State
  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [geminiMode, setGeminiMode] = useState<"bullet_points" | "ask_ai">("bullet_points");
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [activeShareArticle, setActiveShareArticle] = useState<Article | null>(null);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // App Notifications State (persisted in localStorage)
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("mstudi_notifications_enabled");
      if (saved !== null) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return true;
  });

  useEffect(() => {
    try {
      localStorage.setItem("mstudi_notifications_enabled", JSON.stringify(notificationsEnabled));
    } catch (e) {
      // ignore
    }
  }, [notificationsEnabled]);

  const handleToggleNotifications = () => {
    setNotificationsEnabled((prev) => !prev);
  };

  const handleToggleDarkMode = () => {
    setThemeConfig((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  // Filter Articles dynamically according to selected category and search query
  const filteredArticles = articles.filter((article) => {
    if (!article) return false;

    // 1. Selected Category Tab Filter (if not 'All')
    if (selectedCategory && selectedCategory !== "All") {
      const target = selectedCategory.toLowerCase().trim();
      const artCat = (article.category || "").toLowerCase().trim();
      const artSlug = (article.categorySlug || "").toLowerCase().trim();
      
      const matchesCategory =
        artCat === target ||
        artSlug === target ||
        artCat.includes(target) ||
        target.includes(artCat);

      if (!matchesCategory) return false;
    }

    // 2. Search Query Filter
    const matchesSearch =
      searchQuery.trim() === "" ||
      (article.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (article.summary || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (article.category || "").toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  // Console Debugging output for verification
  useEffect(() => {
    console.log(`[Filter Logic] Active Selected Category: "${selectedCategory}", Search Query: "${searchQuery}", Filtered Articles Count: ${filteredArticles.length}/${articles.length}`);
  }, [selectedCategory, searchQuery, filteredArticles.length, articles.length]);

  // Bookmarking Handlers
  const handleToggleBookmark = (articleToToggle: Article) => {
    const isCurrentlyBookmarked = !!articleToToggle.isBookmarked;
    const newBookmarkedState = !isCurrentlyBookmarked;

    setArticles((prev) =>
      prev.map((art) =>
        art.id === articleToToggle.id ? { ...art, isBookmarked: newBookmarkedState } : art
      )
    );
    if (expandedArticle && expandedArticle.id === articleToToggle.id) {
      setExpandedArticle((prev) => (prev ? { ...prev, isBookmarked: newBookmarkedState } : null));
    }
  };

  const savedArticles = articles.filter((art) => art.isBookmarked);

  // Share Dialog Handler
  const handleOpenShare = (article: Article) => {
    setActiveShareArticle(article);
    setShareModalOpen(true);
  };

  // Text Selection & Highlighting
  const handleTextSelectedInReader = (text: string, pIndex: number) => {
    setSelectedText(text);
    setParagraphIndex(pIndex);
  };

  const handleHighlightText = (color: string) => {
    if (!expandedArticle || !selectedText || paragraphIndex === null) return;
    const newHighlight: TextHighlight = {
      id: `hl-${Date.now()}`,
      articleId: expandedArticle.id,
      articleTitle: expandedArticle.title,
      text: selectedText,
      paragraphIndex,
      color: color as "yellow" | "teal" | "purple" | "coral",
      timestamp: "Just now"
    };
    setHighlights((prev) => [newHighlight, ...prev]);
    setSelectedText(null);
    setParagraphIndex(null);
  };

  const handleRemoveHighlight = (id: string) => {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
  };

  return (
    <div
      id="app-root-container"
      className={`h-screen w-full flex justify-center items-center transition-colors duration-300 select-none overflow-hidden ${
        themeConfig.useDeviceFrame
          ? "bg-slate-900 p-2 sm:p-4 md:p-6"
          : themeConfig.darkMode
          ? "bg-zinc-950 text-zinc-100"
          : "bg-white text-zinc-900"
      }`}
    >
      {/* Main App Viewport / iPhone 13 Mobile Frame Emulator Shell */}
      <div
        id="device-frame-wrapper"
        className={`relative w-full transition-all duration-300 flex flex-col overflow-hidden bg-black text-zinc-100 ${
          themeConfig.useDeviceFrame
            ? "max-w-[390px] h-[96vh] max-h-[844px] rounded-[48px] border-[12px] border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-zinc-700/80"
            : "max-w-lg h-full"
        }`}
      >
        {/* iPhone 13 Notch */}
        {themeConfig.useDeviceFrame && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-6 bg-black rounded-b-2xl z-50 flex items-center justify-center px-3 pointer-events-none border-0 shadow-md">
            {/* Speaker Grille */}
            <div className="w-12 h-1 bg-zinc-800/90 rounded-full" />
            {/* Front Camera Lens */}
            <div className="absolute right-4 w-3 h-3 rounded-full bg-zinc-950 border-0 flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-blue-950/80" />
            </div>
          </div>
        )}

        {/* iPhone 13 Hardware Side Buttons */}
        {themeConfig.useDeviceFrame && (
          <>
            {/* Ring/Silent Switch */}
            <div className="hidden sm:block absolute -left-[16px] top-20 w-[4px] h-6 bg-zinc-600 rounded-l-xs pointer-events-none" />
            {/* Volume Up */}
            <div className="hidden sm:block absolute -left-[16px] top-32 w-[4px] h-12 bg-zinc-600 rounded-l-sm pointer-events-none" />
            {/* Volume Down */}
            <div className="hidden sm:block absolute -left-[16px] top-48 w-[4px] h-12 bg-zinc-600 rounded-l-sm pointer-events-none" />
            {/* Power / Side Button */}
            <div className="hidden sm:block absolute -right-[16px] top-36 w-[4px] h-16 bg-zinc-600 rounded-r-sm pointer-events-none" />
          </>
        )}

        {/* System Status Bar */}
        <AndroidStatusBar darkMode={themeConfig.darkMode} />

        {/* Main Application Container */}
        <div
          className="flex-1 flex flex-col min-h-0 relative overflow-hidden"
          onClick={handleScreenTouch}
          onTouchStart={handleScreenTouch}
        >
          {/* Permanent Top Header Bar */}
          {!expandedArticle && activeTab !== "explore" && activeTab !== "profile" && activeTab !== "reels" && (
            <div className="z-40 w-full flex flex-col shrink-0">
              <MaterialTopAppBar
                themeConfig={themeConfig}
                notificationsEnabled={notificationsEnabled}
                onOpenSettings={() => setSettingsModalOpen(true)}
                onToggleDarkMode={handleToggleDarkMode}
                onResetFeed={syncArticlesFeed}
                onOpenAuthModal={() => setAuthModalOpen(true)}
                onToggleDeviceFrame={() =>
                  setThemeConfig((prev) => ({ ...prev, useDeviceFrame: !prev.useDeviceFrame }))
                }
              />
            </div>
          )}

          {/* Active Tab View Rendering */}
          {activeTab === "home" && (
            <NewsCardDeck
              articles={filteredArticles}
              selectedCategory={selectedCategory}
              onExpandArticle={(art) => handleOpenArticleDetail(art)}
              onToggleBookmark={handleToggleBookmark}
              onOpenShare={handleOpenShare}
              onTapBodyText={() => handleScreenTouch()}
              themeConfig={themeConfig}
              isNavVisible={isNavVisible}
              isLoading={isLoadingFeed}
              hasNewPublishedStory={hasNewPublishedStory}
              onLoadNewStories={() => {
                syncArticlesFeed();
                setHasNewPublishedStory(false);
              }}
              onResetStack={() => {
                setSelectedCategory("All");
                setSearchQuery("");
                setHasNewPublishedStory(false);
                resetAutoHideTimer();
              }}
            />
          )}

          {/* News Reels View (Instagram Reel style video feed) */}
          {activeTab === "reels" && (
            <NewsReelsView
              articles={articles.filter((a) => a.cardType === "video" || a.categorySlug === "reels" || a.category === "Reels")}
              onToggleBookmark={handleToggleBookmark}
              onOpenShare={handleOpenShare}
              onOpenArticle={(art) => handleOpenArticleDetail(art)}
              themeConfig={themeConfig}
              onOpenSettings={() => setSettingsModalOpen(true)}
            />
          )}

          {/* Saved Articles Screen */}
          <AnimatePresence>
            {activeTab === "saved" && (
              <SavedView
                savedArticles={savedArticles}
                onOpenArticle={(art) => handleOpenArticleDetail(art)}
                onRemoveBookmark={handleToggleBookmark}
                onOpenShare={handleOpenShare}
                onNavigateHome={() => setActiveTab("home")}
                themeConfig={themeConfig}
                isLoading={isLoadingFeed}
              />
            )}
          </AnimatePresence>

          {/* Explore Screen */}
          <AnimatePresence>
            {activeTab === "explore" && (
              <ExploreView
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenSavedModal={() => setSavedModalOpen(true)}
                onOpenThemeModal={() => setThemeModalOpen(true)}
                onOpenGeminiModal={() => {
                  setGeminiMode("bullet_points");
                  setGeminiModalOpen(true);
                }}
                onResetFeed={() => syncArticlesFeed()}
                onCloseExplore={() => setActiveTab("home")}
                themeConfig={themeConfig}
                savedCount={savedArticles.length}
                onOpenSettings={() => setSettingsModalOpen(true)}
              />
            )}
          </AnimatePresence>

          {/* Profile Screen */}
          <AnimatePresence>
            {activeTab === "profile" && (
              <ProfileView
                themeConfig={themeConfig}
                onUpdateTheme={(updated) => setThemeConfig((prev) => ({ ...prev, ...updated }))}
                savedCount={savedArticles.length}
                highlightsCount={highlights.length}
                onCloseProfile={() => setActiveTab("home")}
                savedArticles={savedArticles}
                onExpandArticle={(art) => handleOpenArticleDetail(art)}
                onToggleBookmark={handleToggleBookmark}
                userSession={userSession}
                onUpdateUserSession={(updated) => setUserSession((prev) => ({ ...prev, ...updated }))}
                onOpenAuthModal={(mode) => {
                  setAuthModalMode(mode || "login");
                  setAuthModalOpen(true);
                }}
                onLogout={handleLogout}
                onOpenDashboard={() => setIsAdminDashboardOpen(true)}
                notificationsEnabled={notificationsEnabled}
                onToggleNotifications={handleToggleNotifications}
                onOpenSettings={() => setSettingsModalOpen(true)}
              />
            )}
          </AnimatePresence>

          {/* Full Width Fixed Bottom Navigation Bar */}
          <AnimatePresence>
            {!expandedArticle && (
              <motion.div
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 80, opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
                className="absolute bottom-0 left-0 right-0 z-40 w-full pointer-events-auto"
                onClick={(e) => {
                  e.stopPropagation();
                  resetAutoHideTimer();
                }}
              >
                <BottomNavBar
                  activeTab={activeTab}
                  onSelectTab={(tab) => {
                    setActiveTab(tab);
                    resetAutoHideTimer();
                  }}
                  themeConfig={themeConfig}
                  isVisible={true}
                  savedCount={savedArticles.length}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Expanded Article or Movie Full View */}
          {expandedArticle && (
            expandedArticle.cardType === "movie" || expandedArticle.movieDetails ? (
              <MovieDetailView
                article={expandedArticle}
                onClose={() => {
                  setExpandedArticle(null);
                  setSelectedText(null);
                  setParagraphIndex(null);
                }}
                onToggleBookmark={handleToggleBookmark}
                onOpenShare={handleOpenShare}
                themeConfig={themeConfig}
              />
            ) : (
              <ArticleReaderView
                article={expandedArticle}
                onClose={() => {
                  setExpandedArticle(null);
                  setSelectedText(null);
                  setParagraphIndex(null);
                }}
                onToggleBookmark={handleToggleBookmark}
                onOpenShare={handleOpenShare}
                onSelectText={handleTextSelectedInReader}
                highlights={highlights}
                themeConfig={themeConfig}
                onOpenGeminiModal={() => {
                  setGeminiMode("bullet_points");
                  setGeminiModalOpen(true);
                }}
              />
            )
          )}

          {/* Interactive Floating Bottom Action Sheet Bar */}
          {expandedArticle && selectedText && (
            <FloatingBottomActionBar
              selectedText={selectedText}
              paragraphIndex={paragraphIndex}
              article={expandedArticle}
              onHighlight={handleHighlightText}
              onOpenShare={handleOpenShare}
              onToggleSave={handleToggleBookmark}
              onCloseBar={() => {
                setSelectedText(null);
                setParagraphIndex(null);
              }}
              themeConfig={themeConfig}
            />
          )}
        </div>
      </div>

      {/* Gemini AI Summarizer & Q&A Modal */}
      <GeminiSummaryModal
        isOpen={geminiModalOpen}
        onClose={() => setGeminiModalOpen(false)}
        article={expandedArticle || (filteredArticles.length > 0 ? filteredArticles[0] : null)}
        selectedText={selectedText}
        initialMode={geminiMode}
        themeConfig={themeConfig}
      />

      {/* Share Sheet Dialog Modal */}
      <ShareSheetModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        article={activeShareArticle}
        selectedText={selectedText}
        themeConfig={themeConfig}
      />

      {/* App Settings Modal (Notifications & Dark/White Mode) */}
      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        notificationsEnabled={notificationsEnabled}
        onToggleNotifications={handleToggleNotifications}
        darkMode={themeConfig.darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        themeConfig={themeConfig}
        onUpdateTheme={(updated) => setThemeConfig((prev) => ({ ...prev, ...updated }))}
      />

      {/* Material You Theme & Frame Customizer Modal */}
      <ThemeSelectorModal
        isOpen={themeModalOpen}
        onClose={() => setThemeModalOpen(false)}
        themeConfig={themeConfig}
        onUpdateTheme={(updated) => setThemeConfig((prev) => ({ ...prev, ...updated }))}
      />

      {/* Saved Articles & Highlights Gallery Modal */}
      <SavedHighlightsModal
        isOpen={savedModalOpen}
        onClose={() => setSavedModalOpen(false)}
        savedArticles={savedArticles}
        highlights={highlights}
        onOpenArticle={(art) => {
          setSavedModalOpen(false);
          setExpandedArticle(art);
        }}
        onRemoveBookmark={handleToggleBookmark}
        onRemoveHighlight={handleRemoveHighlight}
        themeConfig={themeConfig}
      />

      {/* Full-Screen Admin Dashboard Modal */}
      <AnimatePresence>
        {isAdminDashboardOpen && (
          <AdminDashboardView
            themeConfig={themeConfig}
            articles={articles}
            onClose={() => setIsAdminDashboardOpen(false)}
            onArticlesUpdated={() => syncArticlesFeed()}
          />
        )}
      </AnimatePresence>

      {/* Authentication & Verification Login Modal */}
      <AuthLoginModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        themeConfig={themeConfig}
        userSession={userSession}
        onLoginSuccess={(session) => {
          setUserSession(session);
          try {
            localStorage.setItem("flickmeter_user_session", JSON.stringify(session));
          } catch (e) {}
          setAuthModalOpen(false);
          setIsOnboardingOpen(false);
          setActiveTab("home");
        }}
        onLogout={handleLogout}
        initialMode={authModalMode === "staff" ? "login" : "login"}
      />

      {/* Onboarding & Initial Login Flow Modal */}
      <OnboardingFlowModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        themeConfig={themeConfig}
        userSession={userSession}
        onLoginSuccess={(session) => {
          setUserSession(session);
          try {
            localStorage.setItem("flickmeter_user_session", JSON.stringify(session));
          } catch (e) {}
          setIsOnboardingOpen(false);
          setAuthModalOpen(false);
          setActiveTab("home");
        }}
        onCompleteOnboarding={() => {
          setIsOnboardingOpen(false);
          setActiveTab("home");
        }}
      />

    </div>
  );
}
