import React, { useState, useRef, useEffect } from "react";
import { Article, ThemeConfig } from "../types";
import { PALETTES } from "../utils/theme";
import {
  X,
  Star,
  Play,
  Pause,
  Bookmark,
  Share2,
  Tv,
  Globe,
  Clapperboard,
  Users,
  Check,
  ChevronLeft,
  BarChart2,
  History,
  TrendingUp,
  Sparkles,
  Trash2,
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Props {
  article: Article;
  onClose: () => void;
  onToggleBookmark: (article: Article) => void;
  onOpenShare: (article: Article) => void;
  themeConfig: ThemeConfig;
}

interface RatingHistoryItem {
  id: string;
  movieTitle: string;
  posterUrl?: string;
  rating: number;
  date: string;
}

export const MovieDetailView: React.FC<Props> = ({
  article,
  onClose,
  onToggleBookmark,
  onOpenShare,
  themeConfig
}) => {
  const movie = article.movieDetails;
  const activePalette = PALETTES[themeConfig.palette][themeConfig.darkMode ? "dark" : "light"];

  const [isPlayingTrailer, setIsPlayingTrailer] = useState(false);
  const [userStarRating, setUserStarRating] = useState<number>(movie?.userRating || 0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [ratingSavedMsg, setRatingSavedMsg] = useState(false);
  const [showAllCast, setShowAllCast] = useState(false);

  // Initial breakdown distribution data for FlickMeter graph
  const [distribution, setDistribution] = useState(() => {
    const baseRating = Math.round(movie?.rating || 8);
    return Array.from({ length: 10 }, (_, i) => {
      const stars = 10 - i;
      const isBase = stars === baseRating;
      const count = isBase ? 120 : stars > baseRating - 2 && stars < baseRating + 2 ? 40 : 5;
      return {
        stars,
        label: `${stars} ★`,
        percent: isBase ? 60 : stars > baseRating - 2 && stars < baseRating + 2 ? 20 : 2,
        count
      };
    });
  });

  // Load User Rating History from LocalStorage
  const [history, setHistory] = useState<RatingHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem("flickmeter_user_history");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return [];
  });

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem("flickmeter_user_history", JSON.stringify(history));
    } catch (e) {
      // ignore
    }
  }, [history]);

  if (!movie) return null;

  const handleToggleTrailer = () => {
    if (videoRef.current) {
      if (isPlayingTrailer) {
        videoRef.current.pause();
        setIsPlayingTrailer(false);
      } else {
        videoRef.current.play().then(() => setIsPlayingTrailer(true)).catch(() => {});
      }
    }
  };

  const handleRateMovie = (stars: number) => {
    setUserStarRating(stars);
    setRatingSavedMsg(true);

    // Update graph distribution dynamically
    setDistribution((prev) =>
      prev.map((item) => {
        if (item.stars === stars) {
          const newCount = item.count + 1;
          return { ...item, count: newCount, percent: Math.min(100, item.percent + 2) };
        }
        return item;
      })
    );

    // Add to User History
    const newHistoryItem: RatingHistoryItem = {
      id: "hist-" + Date.now(),
      movieTitle: article.title,
      posterUrl: movie.posterUrl || article.imageUrl,
      rating: stars,
      date: "Just now"
    };

    setHistory((prev) => [newHistoryItem, ...prev.filter((h) => h.movieTitle !== article.title)]);

    setTimeout(() => setRatingSavedMsg(false), 3500);
  };

  const handleRemoveHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <motion.div
      id="movie-detail-view"
      initial={{ x: "100%", opacity: 1 }}
      animate={{ x: "0%", opacity: 1 }}
      exit={{ x: "100%", opacity: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className={`absolute inset-0 z-50 flex flex-col overflow-y-auto select-none transition-colors duration-300 ${
        themeConfig.darkMode ? "bg-zinc-950 text-white" : "bg-white text-zinc-900"
      }`}
    >
      {/* Floating Top Header Controls */}
      <div className={`sticky top-0 z-50 flex items-center justify-between p-3.5 backdrop-blur-md transition-colors ${
        themeConfig.darkMode 
          ? "bg-gradient-to-b from-black/90 via-black/60 to-transparent" 
          : "bg-gradient-to-b from-white/90 via-white/60 to-transparent"
      }`}>
        <button
          onClick={onClose}
          className={`p-2 rounded-full transition-all active:scale-90 ${
            themeConfig.darkMode 
              ? "bg-black/60 text-white hover:bg-black/90 border border-white/20" 
              : "bg-white/80 text-zinc-900 hover:bg-white border border-zinc-300/80 shadow-md"
          }`}
          title="Back to feed"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onToggleBookmark(article)}
            className={`p-2 rounded-full border transition-all active:scale-90 ${
              article.isBookmarked
                ? "bg-amber-500 border-amber-400 text-black shadow-lg shadow-amber-500/40"
                : themeConfig.darkMode
                ? "bg-black/60 border-white/20 text-white hover:bg-black/80"
                : "bg-white/80 border-zinc-300/80 text-zinc-900 hover:bg-white shadow-md"
            }`}
            title="Bookmark movie"
          >
            <Bookmark className={`w-4 h-4 ${article.isBookmarked ? "fill-black" : ""}`} />
          </button>
          <button
            onClick={() => onOpenShare(article)}
            className={`p-2 rounded-full border transition-all active:scale-90 ${
              themeConfig.darkMode 
                ? "bg-black/60 border-white/20 text-white hover:bg-black/80" 
                : "bg-white/80 border-zinc-300/80 text-zinc-900 hover:bg-white shadow-md"
            }`}
            title="Share movie"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1. FIRST SECTION: TRAILER / POSTER + TITLE & RATING HEADER */}
      <div className="relative w-full shrink-0 -mt-14">
        {/* Poster / Trailer Stage */}
        <div className="relative w-full h-[320px] bg-black overflow-hidden group">
          {movie.trailerUrl ? (
            <video
              ref={videoRef}
              src={movie.trailerUrl}
              poster={movie.posterUrl || article.imageUrl}
              playsInline
              loop
              className="w-full h-full object-cover"
              onClick={handleToggleTrailer}
            />
          ) : (
            <img
              src={movie.posterUrl || article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          )}

          <div className={`absolute inset-0 pointer-events-none ${
            themeConfig.darkMode 
              ? "bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" 
              : "bg-gradient-to-t from-white via-white/40 to-transparent"
          }`} />

          {/* Play Trailer Button overlay */}
          {movie.trailerUrl && !isPlayingTrailer && (
            <button
              onClick={handleToggleTrailer}
              className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-amber-500/90 text-black flex items-center justify-center shadow-2xl shadow-amber-500/50 hover:scale-105 transition-all border border-amber-300 z-20"
            >
              <Play className="w-8 h-8 fill-black ml-1" />
            </button>
          )}

          {isPlayingTrailer && (
            <button
              onClick={handleToggleTrailer}
              className="absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-full bg-black/70 text-white backdrop-blur-md text-xs font-semibold flex items-center space-x-1.5 border border-white/20"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Trailer</span>
            </button>
          )}
        </div>

        {/* Title, Year, Duration, Rating Badge */}
        <div className="px-5 -mt-12 relative z-20 flex flex-col space-y-2">
          {/* Genre Badges */}
          <div className="flex flex-wrap gap-1.5">
            {movie.genres?.map((g) => (
              <span
                key={g}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  themeConfig.darkMode
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-amber-100 text-amber-900 border-amber-300"
                }`}
              >
                {g}
              </span>
            ))}
          </div>

          <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight ${
            themeConfig.darkMode ? "text-white" : "text-zinc-900"
          }`}>
            {article.title}
          </h1>

          <div className={`flex items-center space-x-3 text-xs font-semibold ${
            themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600"
          }`}>
            {movie.releaseYear && <span>{movie.releaseYear}</span>}
            {movie.duration && (
              <>
                <span>•</span>
                <span>{movie.duration}</span>
              </>
            )}
          </div>

          {/* FlickMeter Rating Banner */}
          <div className={`flex items-center space-x-4 pt-2 border-t ${
            themeConfig.darkMode ? "border-zinc-800/80" : "border-zinc-200"
          }`}>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500">
                <Star className="w-6 h-6 fill-amber-400" />
              </div>
              <div>
                <div className="flex items-baseline space-x-1">
                  <span className={`text-xl font-black ${
                    themeConfig.darkMode ? "text-white" : "text-zinc-900"
                  }`}>{movie.rating}</span>
                  <span className={`text-xs ${
                    themeConfig.darkMode ? "text-zinc-400" : "text-zinc-500"
                  }`}>/ 10</span>
                </div>
                <div className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">
                  FlickPulse™ Score
                </div>
              </div>
            </div>

            {/* Quick Rate Trigger button */}
            <a
              href="#flickmeter-section"
              className="ml-auto px-4 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs flex items-center space-x-1.5 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
            >
              <Star className="w-3.5 h-3.5 fill-black" />
              <span>Rate Movie Score</span>
            </a>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* 2. SYNOPSIS SECTION */}
        <div className={`space-y-2 p-4 rounded-2xl border ${
          themeConfig.darkMode 
            ? "bg-zinc-900/80 border-zinc-800" 
            : "bg-amber-50/60 border-amber-200/80 shadow-sm"
        }`}>
          <h3 className={`text-sm font-extrabold uppercase tracking-widest flex items-center space-x-2 ${
            themeConfig.darkMode ? "text-amber-400" : "text-amber-800"
          }`}>
            <Clapperboard className="w-4 h-4" />
            <span>Synopsis & Overview</span>
          </h3>
          <p className={`text-base sm:text-lg leading-relaxed font-medium ${
            themeConfig.darkMode ? "text-zinc-200" : "text-zinc-800"
          }`}>
            {movie.synopsis}
          </p>
        </div>

        {/* 3. LANGUAGES AVAILABLE */}
        <div className={`space-y-2.5 p-4 rounded-2xl border ${
          themeConfig.darkMode 
            ? "bg-zinc-900/80 border-zinc-800" 
            : "bg-white border-zinc-200 shadow-sm"
        }`}>
          <h3 className={`text-xs font-extrabold uppercase tracking-widest flex items-center space-x-1.5 ${
            themeConfig.darkMode ? "text-amber-400" : "text-amber-800"
          }`}>
            <Globe className="w-3.5 h-3.5" />
            <span>Languages Available</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {movie.languages.map((lang) => (
              <span
                key={lang}
                className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                  themeConfig.darkMode
                    ? "bg-zinc-800 text-zinc-200 border-zinc-700/80"
                    : "bg-zinc-100 text-zinc-800 border-zinc-200"
                }`}
              >
                {lang}
              </span>
            ))}
          </div>
        </div>

        {/* 4. CAST & DIRECTOR */}
        <div className={`space-y-3 p-4 rounded-2xl border ${
          themeConfig.darkMode 
            ? "bg-zinc-900/80 border-zinc-800" 
            : "bg-white border-zinc-200 shadow-sm"
        }`}>
          <h3 className={`text-xs font-extrabold uppercase tracking-widest flex items-center space-x-1.5 ${
            themeConfig.darkMode ? "text-amber-400" : "text-amber-800"
          }`}>
            <Users className="w-3.5 h-3.5" />
            <span>Cast & Crew</span>
          </h3>

          {/* Director */}
          <div className={`flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-semibold pb-2 border-b ${
            themeConfig.darkMode 
              ? "text-zinc-400 border-zinc-800" 
              : "text-zinc-600 border-zinc-200"
          }`}>
            <div>
              <span className={themeConfig.darkMode ? "text-zinc-500" : "text-zinc-500"}>Director: </span>
              <span className={`font-bold ${
                themeConfig.darkMode ? "text-white" : "text-zinc-900"
              }`}>{movie.director}</span>
            </div>
          </div>

          {/* Cast Horizontal Cards */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {(showAllCast ? movie.cast : movie.cast.slice(0, 3)).map((actor, idx) => (
              <div
                key={actor.name + idx}
                className={`flex items-center space-x-2.5 p-2 rounded-xl border ${
                  themeConfig.darkMode
                    ? "bg-zinc-950/60 border-zinc-800/80"
                    : "bg-zinc-50 border-zinc-200"
                }`}
              >
                {actor.avatar ? (
                  <img
                    src={actor.avatar}
                    alt={actor.name}
                    className="w-10 h-10 rounded-full object-cover border border-zinc-300 dark:border-zinc-700 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 text-xs font-bold shrink-0">
                    {actor.name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className={`text-xs font-bold truncate ${
                    themeConfig.darkMode ? "text-white" : "text-zinc-900"
                  }`}>{actor.name}</div>
                  <div className={`text-[10px] truncate ${
                    themeConfig.darkMode ? "text-zinc-400" : "text-zinc-500"
                  }`}>{actor.character}</div>
                </div>
              </div>
            ))}

            {!showAllCast && movie.cast.length > 3 && (
              <button
                onClick={() => setShowAllCast(true)}
                className={`flex items-center justify-center space-x-1.5 p-2 rounded-xl border transition-colors cursor-pointer ${
                  themeConfig.darkMode
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                    : "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                }`}
              >
                <Plus className="w-4 h-4" />
                <span className="text-xs font-bold">+{movie.cast.length - 3} More</span>
              </button>
            )}
          </div>
          {showAllCast && movie.cast.length > 3 && (
            <button
              onClick={() => setShowAllCast(false)}
              className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline pt-1 block"
            >
              Show Less Cast
            </button>
          )}
        </div>

        {/* 5. WHERE AVAILABLE NOW (STREAMING) */}
        <div className={`space-y-3 p-4 rounded-2xl border ${
          themeConfig.darkMode 
            ? "bg-zinc-900/80 border-zinc-800" 
            : "bg-white border-zinc-200 shadow-sm"
        }`}>
          <h3 className={`text-xs font-extrabold uppercase tracking-widest flex items-center space-x-1.5 ${
            themeConfig.darkMode ? "text-amber-400" : "text-amber-800"
          }`}>
            <Tv className="w-3.5 h-3.5" />
            <span>Where to Watch</span>
          </h3>
          <div className="space-y-2">
            {movie.streamingOn.map((platform) => (
              <div
                key={platform.platform}
                className={`flex items-center justify-between p-3 rounded-xl border ${
                  themeConfig.darkMode
                    ? "bg-zinc-950/70 border-zinc-800"
                    : "bg-zinc-50 border-zinc-200"
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-xs border border-amber-500/30">
                    {platform.platform.charAt(0)}
                  </div>
                  <div>
                    <div className={`text-xs font-bold ${
                      themeConfig.darkMode ? "text-white" : "text-zinc-900"
                    }`}>{platform.platform}</div>
                    <div className={`text-[10px] ${
                      themeConfig.darkMode ? "text-zinc-400" : "text-zinc-500"
                    }`}>{platform.quality || "Stream Now"}</div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500 text-black shadow">
                  Watch Now
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 6. FLICKMETER SECTION (RATING + GRAPH + USER HISTORY) */}
        <div
          id="flickmeter-section"
          className={`space-y-5 p-5 rounded-2xl border text-left relative overflow-hidden shadow-xl ${
            themeConfig.darkMode
              ? "bg-gradient-to-br from-amber-950/50 via-zinc-900 to-zinc-950 border-amber-500/40"
              : "bg-gradient-to-br from-amber-50/90 via-white to-amber-50/40 border-amber-300"
          }`}
        >
          {/* Section Header */}
          <div className={`flex items-center justify-between pb-3 border-b ${
            themeConfig.darkMode ? "border-amber-500/20" : "border-amber-200"
          }`}>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-amber-500 text-black font-black flex items-center justify-center shadow-lg shadow-amber-500/30">
                <Sparkles className="w-4 h-4 fill-black" />
              </div>
              <div>
                <h3 className={`text-base font-black tracking-wide flex items-center space-x-1.5 ${
                  themeConfig.darkMode ? "text-white" : "text-zinc-900"
                }`}>
                  <span>FlickPulse Rating</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                    themeConfig.darkMode
                      ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                      : "bg-amber-100 text-amber-800 border-amber-300"
                  }`}>
                    Live Score
                  </span>
                </h3>
                <p className={`text-[11px] ${
                  themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600"
                }`}>Audience Rating Graph & History Tracker</p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xl font-black text-amber-500">{movie.rating} / 10</div>
              <div className={`text-[10px] ${
                themeConfig.darkMode ? "text-zinc-400" : "text-zinc-500"
              }`}>{movie.voteCount || "540K"} votes</div>
            </div>
          </div>

          {/* Interactive Star Rating Selector */}
          <div className={`text-center py-2 rounded-xl border p-3 space-y-2 ${
            themeConfig.darkMode 
              ? "bg-black/40 border-amber-500/20" 
              : "bg-white border-amber-200 shadow-sm"
          }`}>
            <span className={`text-xs font-extrabold uppercase tracking-widest block ${
              themeConfig.darkMode ? "text-amber-300" : "text-amber-800"
            }`}>
              {userStarRating > 0
                ? `Your FlickPulse Rating: ${userStarRating} / 10 Stars`
                : "Tap a Star to Rate this Movie"}
            </span>

            {/* 10 Star Rating Row - Responsive Wrapped Box */}
            <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 py-1.5 max-w-full px-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((starVal) => {
                const active = starVal <= (hoverRating || userStarRating);
                return (
                  <button
                    key={starVal}
                    onMouseEnter={() => setHoverRating(starVal)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => handleRateMovie(starVal)}
                    className="p-0.5 transition-transform active:scale-125 focus:outline-none shrink-0"
                    title={`Rate ${starVal}/10`}
                  >
                    <Star
                      className={`w-4 h-4 sm:w-5 sm:h-5 ${
                        active
                          ? "fill-amber-400 text-amber-400 drop-shadow-md"
                          : themeConfig.darkMode
                          ? "text-zinc-600 fill-zinc-800"
                          : "text-zinc-300 fill-zinc-200"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {ratingSavedMsg && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/20 py-1.5 px-3 rounded-full inline-flex items-center space-x-1.5 border border-amber-500/40"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved to Rating History!</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* FLICKPULSE GRAPH (AUDIENCE BREAKDOWN CHART) */}
          <div className="space-y-3 pt-1">
            <div className={`flex items-center justify-between text-xs font-bold ${
              themeConfig.darkMode ? "text-zinc-300" : "text-zinc-700"
            }`}>
              <span className="flex items-center space-x-1.5">
                <BarChart2 className="w-4 h-4 text-amber-500" />
                <span>Audience Rating Breakdown</span>
              </span>
              <span className="text-[10px] text-amber-600 dark:text-amber-400/90 font-mono">10 Stars Distribution</span>
            </div>

            {/* Horizontal Distribution Bars */}
            <div className={`space-y-2 p-3.5 rounded-xl border ${
              themeConfig.darkMode 
                ? "bg-black/50 border-zinc-800/80" 
                : "bg-white border-amber-200/80 shadow-sm"
            }`}>
              {distribution.map((item) => (
                <div key={item.stars} className="flex items-center space-x-2.5 text-xs">
                  <span className={`w-8 text-[11px] font-extrabold text-right shrink-0 ${
                    themeConfig.darkMode ? "text-zinc-400" : "text-zinc-600"
                  }`}>
                    {item.label}
                  </span>
                  <div className={`flex-1 h-3 rounded-full overflow-hidden relative ${
                    themeConfig.darkMode ? "bg-zinc-800" : "bg-zinc-200"
                  }`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percent}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className={`h-full rounded-full ${
                        item.stars >= 8
                          ? "bg-gradient-to-r from-amber-500 to-amber-300"
                          : item.stars >= 5
                          ? "bg-amber-500"
                          : "bg-zinc-400 dark:bg-zinc-600"
                      }`}
                    />
                  </div>
                  <span className={`w-12 text-[10px] font-mono text-right shrink-0 ${
                    themeConfig.darkMode ? "text-zinc-400" : "text-zinc-500"
                  }`}>
                    {item.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* USER RATING HISTORY SECTION */}
          <div className={`space-y-3 pt-2 border-t ${
            themeConfig.darkMode ? "border-amber-500/20" : "border-amber-200"
          }`}>
            <div className={`flex items-center justify-between text-xs font-bold ${
              themeConfig.darkMode ? "text-zinc-300" : "text-zinc-700"
            }`}>
              <span className="flex items-center space-x-1.5">
                <History className="w-4 h-4 text-amber-500" />
                <span>Your Rating History</span>
              </span>
              <span className={`text-[10px] ${
                themeConfig.darkMode ? "text-zinc-400" : "text-zinc-500"
              }`}>{history.length} Movies Rated</span>
            </div>

            {history.length === 0 ? (
              <div className={`p-4 rounded-xl border text-center text-xs ${
                themeConfig.darkMode 
                  ? "bg-black/40 border-zinc-800 text-zinc-400" 
                  : "bg-white border-zinc-200 text-zinc-500 shadow-sm"
              }`}>
                No rating history yet. Rate this movie above to add your first entry!
              </div>
            ) : (
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                      themeConfig.darkMode
                        ? "bg-black/60 border-zinc-800/90 hover:border-amber-500/30 text-white"
                        : "bg-white border-zinc-200 hover:border-amber-300 text-zinc-900 shadow-sm"
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      {item.posterUrl ? (
                        <img
                          src={item.posterUrl}
                          alt={item.movieTitle}
                          className="w-9 h-11 rounded-lg object-cover border border-zinc-300 dark:border-zinc-700 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-11 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600 font-bold shrink-0">
                          <Clapperboard className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className={`font-extrabold truncate ${
                          themeConfig.darkMode ? "text-white" : "text-zinc-900"
                        }`}>{item.movieTitle}</div>
                        <div className={`text-[10px] flex items-center space-x-2 mt-0.5 ${
                          themeConfig.darkMode ? "text-zinc-400" : "text-zinc-500"
                        }`}>
                          <span>{item.date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2.5 shrink-0 ml-2">
                      <div className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 font-extrabold text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{item.rating} / 10</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

