import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Article, ThemeConfig, NewsCategory } from "../types";
import {
  X,
  LayoutDashboard,
  PlusCircle,
  FileText,
  BarChart3,
  Trash2,
  CheckCircle2,
  Search,
  Sparkles,
  Eye,
  Settings,
  RefreshCw,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
  Vote,
  Plus,
  HelpCircle,
  Image as ImageIcon,
  Star,
  Film,
  Video,
  Play,
  Layers,
  ThumbsUp,
  Upload,
  ExternalLink,
  Globe,
  UserPlus,
  Users,
  Clapperboard,
  DollarSign,
  Link,
  Megaphone,
  Newspaper,
  Pin,
  GripVertical,
  Lock,
  Edit3,
  Bell,
  Check
} from "lucide-react";
import { NewsCard } from "./NewsCard";
import { ArticleReaderView } from "./ArticleReaderView";
import { motion } from "motion/react";

interface AdminDashboardProps {
  themeConfig: ThemeConfig;
  articles: Article[];
  onClose: () => void;
  onArticlesUpdated: () => void;
}

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

interface CinemaPoll {
  id: string;
  question: string;
  category: string;
  totalVotes: number;
  options: PollOption[];
  badge?: string;
  userVotedOptionId?: string;
}

const DEFAULT_INITIAL_POLLS: CinemaPoll[] = [
  {
    id: "poll-1",
    question: "Which 2026 Pan-India release are you most excited for?",
    category: "Fan Battles",
    badge: "Trending Poll",
    totalVotes: 3420,
    options: [
      { id: "opt-1", text: "Empuraan (L2)", votes: 1540 },
      { id: "opt-2", text: "Coolie (Rajinikanth)", votes: 1120 },
      { id: "opt-3", text: "Spirit (Prabhas)", votes: 760 }
    ]
  },
  {
    id: "poll-2",
    question: "Will L2: Empuraan breach the ₹200 Crore club globally?",
    category: "Box Office",
    badge: "Box Office Prediction",
    totalVotes: 2890,
    options: [
      { id: "opt-4", text: "Yes, easily in week 1", votes: 1980 },
      { id: "opt-5", text: "No, ₹150Cr lifetime max", votes: 910 }
    ]
  }
];

const HIGH_RES_GALLERY_PRESETS = [
  {
    name: "L2 Empuraan 4K Cinema Stills",
    title: "Exclusive High-Res Stills: L2 Empuraan Sets & Location Coverage",
    publisher: "FlickPulse Gallery Desk",
    summary: "Browse 5 high-resolution 4K production stills from Mohanlal & Prithviraj Sukumaran's upcoming mega project.",
    slots: [
      { url: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=1600", caption: "Prithviraj directing a high-octane action sequence in London" },
      { url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=1600", caption: "Mohanlal in character as Stephen Nedumpally / Khureshi Ab'raam" },
      { url: "https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&q=80&w=1600", caption: "Massive political rally arena built on location" },
      { url: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=1600", caption: "International stunt choreography crew on location" },
      { url: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1600", caption: "Night schedule cinema lighting rig and RED camera setup" }
    ]
  },
  {
    name: "Cannes Red Carpet Premiere",
    title: "Cannes Film Festival Red Carpet & Celebrity Arrivals",
    publisher: "World Cinema Stills",
    summary: "High-resolution 16:9 photography capturing stars, haute couture, and world premiere celebrations.",
    slots: [
      { url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1600", caption: "Star-studded red carpet arrival at Palais des Festivals" },
      { url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1600", caption: "Grand auditorium standing ovation and applause" },
      { url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=1600", caption: "Backstage portrait session with lead cast & director" },
      { url: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&q=80&w=1600", caption: "Official jury photocall and press conference" }
    ]
  },
  {
    name: "Anamorphic Cinematography Stills",
    title: "The Art of Anamorphic Frames: Cinema Still Breakdown",
    publisher: "Cinematography Desk",
    summary: "High definition 16:9 aspect-ratio framing breakdown showing color palettes, lighting setups, and camera angles.",
    slots: [
      { url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=1600", caption: "Symmetrical 35mm composition with natural volumetric light" },
      { url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=1600", caption: "High contrast neon noir color grading in urban night scenes" },
      { url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=1600", caption: "Wide angle anamorphic landscape with dramatic sky" }
    ]
  }
];

const STOCK_GALLERY_IMAGES = [
  { url: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=1600", title: "Cinema Stage Lighting", category: "Sets" },
  { url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=1600", title: "Vintage Cinema Projector & Screen", category: "Theater" },
  { url: "https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&q=80&w=1600", title: "High-Octane Concert Arena", category: "Live" },
  { url: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=1600", title: "Action Stills Rig", category: "Action" },
  { url: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1600", title: "Film Director Monitor Setup", category: "BTS" },
  { url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1600", title: "Grand Red Carpet Ceremony", category: "Gala" },
  { url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1600", title: "Stage Performance Spotlight", category: "Stage" },
  { url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=1600", title: "Celebrity Portrait Studio", category: "Portrait" },
  { url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=1600", title: "Volumetric Studio Lighting", category: "Art" },
  { url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=1600", title: "Neon Cyberpunk Film Frame", category: "Sci-Fi" },
  { url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=1600", title: "Anamorphic Sunset Landscape", category: "Landscape" },
  { url: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&q=80&w=1600", title: "Live Film Festival Audience", category: "Festival" }
];

const CATEGORIES: NewsCategory[] = [
  "Movies & TV Shows",
  "Mollywood",
  "Kollywood",
  "Bollywood",
  "Tollywood",
  "Hollywood",
  "OTT Releases",
  "Box Office",
  "Movie Reviews",
  "Music & Podcasts",
  "Celebrity & Pop Culture"
];

const POLL_CATEGORIES = [
  "Fan Battles",
  "Box Office",
  "Oscars & Awards",
  "Casting",
  "OTT & Streaming",
  "Movie Reviews"
];

const LiveDeviceEmulator: React.FC<{
  article: Article;
  themeConfig: ThemeConfig;
  titleLabel?: string;
}> = ({ article, themeConfig, titleLabel = "Reference Preview" }) => {
  return (
    <div className="w-full flex flex-col items-center sticky top-2">
      {/* Emulator Header Status */}
      <div className="w-full max-w-[380px] flex items-center justify-between mb-2.5 px-1">
        <div className="flex items-center space-x-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 font-google-sans">
            {titleLabel}
          </span>
        </div>
        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 font-google-sans">
          Reference Output (Non-interactive)
        </span>
      </div>

      {/* Clean Screen Container with Border Stroke Division (No Outer Smartphone Frame) */}
      <div className="w-full max-w-[380px] bg-slate-950 rounded-2xl overflow-hidden flex flex-col relative border border-slate-700/80 shadow-md">
        {/* Top Status Bar */}
        <div className="w-full h-6 bg-slate-900/90 text-white text-[10px] font-bold flex items-center justify-between px-4 pt-0.5 z-20 flex-shrink-0 border-b border-slate-800 font-google-sans">
          <span>9:41</span>
          <div className="flex items-center space-x-1 text-[9px]">
            <span>5G</span>
            <div className="w-3.5 h-2 border border-white/80 rounded-xs relative flex items-center p-0.5">
              <div className="h-full w-2 bg-emerald-400 rounded-2xs"></div>
            </div>
          </div>
        </div>

        {/* Screen Navigation Header */}
        <div className="bg-slate-900/90 border-b border-slate-800 px-3 py-1.5 flex items-center justify-between text-white flex-shrink-0 z-10 font-google-sans">
          <span className="text-xs font-black tracking-widest text-rose-500">FLICKPULSE</span>
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-google-sans">REFERENCE PREVIEW</span>
        </div>

        {/* Scrollable Feed Card Viewport (Lengthier Height & Non-interactive reference) */}
        <div className="w-full h-[680px] min-h-[620px] overflow-y-auto p-2 space-y-2 custom-scrollbar bg-slate-900/40 pointer-events-none select-none">
          <NewsCard
            article={article}
            onExpandArticle={() => {}}
            onToggleBookmark={() => {}}
            onOpenShare={() => {}}
            themeConfig={themeConfig}
            isActive={true}
          />
        </div>

        {/* Bottom Home Indicator Bar */}
        <div className="w-full h-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-center flex-shrink-0">
          <div className="w-20 h-1 bg-slate-500/60 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

interface AutoResizingTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
}

const AutoResizingTextarea: React.FC<AutoResizingTextareaProps> = ({
  value,
  onChange,
  className = "",
  rows = 3,
  ...props
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const autoResize = useCallback(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      const scrollH = el.scrollHeight;
      const lineBreaks = (value || "").split("\n").length;
      const charLength = (value || "").length;
      // Estimate lines needed: accounts for newlines and text wrapping (~55 chars/line at text-xs)
      const estimatedLines = Math.max(rows, lineBreaks, Math.ceil(charLength / 55));
      const minEstHeight = estimatedLines * 22 + 18;
      const calculatedHeight = Math.max(scrollH, minEstHeight);

      el.style.height = `${calculatedHeight}px`;
    }
  }, [value, rows]);

  useEffect(() => {
    autoResize();
  }, [value, autoResize]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      autoResize();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [autoResize]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => {
        onChange?.(e);
        autoResize();
      }}
      rows={rows}
      className={`${className} overflow-hidden resize-none transition-[height] duration-75`}
      {...props}
    />
  );
};

export const AdminDashboardView: React.FC<AdminDashboardProps> = ({
  themeConfig,
  articles,
  onClose,
  onArticlesUpdated
}) => {
  const [activeTab, setActiveTab] = useState<
    "overview" | "create" | "full_image_gallery" | "gallery" | "polls" | "reviews" | "reels" | "monetization" | "manage"
  >("overview");

  // Push Notification Toggle State across all sections
  const [sendPushNotification, setSendPushNotification] = useState<boolean>(true);

  // State for Open Article Preview Modal and Drag-and-Drop Pinning
  const [openPreviewArticle, setOpenPreviewArticle] = useState<Article | null>(null);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [draggedArticleId, setDraggedArticleId] = useState<string | null>(null);
  const [dragOverArticleId, setDragOverArticleId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<NewsCategory>("Movies & TV Shows");
  const [publisher, setPublisher] = useState("FlickPulse Desk");
  const [summary, setSummary] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [articleCardType, setArticleCardType] = useState<"article" | "full_image">("article");
  const [articleGalleryUrls, setArticleGalleryUrls] = useState<string[]>([]);
  const [contentParagraphs, setContentParagraphs] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const articleBulkFileInputRef = useRef<HTMLInputElement | null>(null);

  // Form State for Full Image Gallery Card
  const [figTitle, setFigTitle] = useState("");
  const [figCategory, setFigCategory] = useState<NewsCategory>("Movies & TV Shows");
  const [figPublisher, setFigPublisher] = useState("FlickPulse Desk");
  const [figSummary, setFigSummary] = useState("");
  const [figImageUrl, setFigImageUrl] = useState("");
  const [figGalleryUrls, setFigGalleryUrls] = useState<string[]>([]);
  const [figContentParagraphs, setFigContentParagraphs] = useState("");
  const [figSuccessMessage, setFigSuccessMessage] = useState<string | null>(null);
  const [figIsDragging, setFigIsDragging] = useState(false);
  const figFileInputRef = useRef<HTMLInputElement | null>(null);
  const figBulkFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFigImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setFigImageUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFigBulkFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (fileArray.length === 0) return;

    fileArray.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const res = e.target.result as string;
          if (idx === 0 && !figImageUrl) {
            setFigImageUrl(res);
          }
          setFigGalleryUrls((prev) => {
            if (prev.length >= 10) return prev;
            return [...prev, res];
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFigDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setFigIsDragging(true);
  };

  const handleFigDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setFigIsDragging(false);
  };

  const handleFigDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setFigIsDragging(false);
    if (e.dataTransfer.files) {
      if (e.dataTransfer.files.length > 1) {
        handleFigBulkFiles(e.dataTransfer.files);
      } else if (e.dataTransfer.files[0]) {
        handleFigImageFile(e.dataTransfer.files[0]);
      }
    }
  };

  const handleFigFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      if (e.target.files.length > 1) {
        handleFigBulkFiles(e.target.files);
      } else if (e.target.files[0]) {
        handleFigImageFile(e.target.files[0]);
      }
    }
  };

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImageUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleArticleBulkFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (fileArray.length === 0) return;

    fileArray.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const res = e.target.result as string;
          if (idx === 0 && !imageUrl) {
            setImageUrl(res);
          }
          setArticleGalleryUrls((prev) => {
            if (prev.length >= 10) return prev;
            return [...prev, res];
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      if (e.dataTransfer.files.length > 1) {
        handleArticleBulkFiles(e.dataTransfer.files);
      } else if (e.dataTransfer.files[0]) {
        handleImageFile(e.dataTransfer.files[0]);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      if (e.target.files.length > 1) {
        handleArticleBulkFiles(e.target.files);
      } else if (e.target.files[0]) {
        handleImageFile(e.target.files[0]);
      }
    }
  };

  // Form State for Gallery Post
  const [galleryTitle, setGalleryTitle] = useState("");
  const [galleryPublisher, setGalleryPublisher] = useState("Photo Desk");
  const [gallerySummary, setGallerySummary] = useState("");
  const [visibleSlotCount, setVisibleSlotCount] = useState<number>(3);
  const [galleryCustomBgUrl, setGalleryCustomBgUrl] = useState<string>("");
  const [gallerySlots, setGallerySlots] = useState<{ url: string; caption: string }[]>(
    Array(10).fill(null).map(() => ({ url: "", caption: "" }))
  );
  const [gallerySuccessMessage, setGallerySuccessMessage] = useState<string | null>(null);
  const [draggingSlotIndex, setDraggingSlotIndex] = useState<number | null>(null);
  const [showStockGalleryPicker, setShowStockGalleryPicker] = useState(false);
  const [targetStockSlotIndex, setTargetStockSlotIndex] = useState<number | null>(null);
  const bulkFileInputRef = useRef<HTMLInputElement | null>(null);
  const galleryCustomBgFileRef = useRef<HTMLInputElement | null>(null);

  const handleGalleryCustomBgFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setGalleryCustomBgUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyPreset = (presetIndex: number) => {
    const p = HIGH_RES_GALLERY_PRESETS[presetIndex];
    if (!p) return;
    setGalleryTitle(p.title);
    setGalleryPublisher(p.publisher);
    setGallerySummary(p.summary);
    setVisibleSlotCount(p.slots.length);
    setGalleryCustomBgUrl("");
    const newSlots = p.slots.map((s) => ({ url: s.url, caption: s.caption }));
    while (newSlots.length < 10) {
      newSlots.push({ url: "", caption: "" });
    }
    setGallerySlots(newSlots);
    setGallerySuccessMessage(`Loaded "${p.name}" preset with 4K Gallery-size images!`);
    setTimeout(() => setGallerySuccessMessage(null), 3000);
  };

  const handleSelectStockImage = (stockUrl: string, defaultCaption: string) => {
    if (targetStockSlotIndex !== null && targetStockSlotIndex >= 0) {
      setGallerySlots((prev) => {
        const copy = [...prev];
        copy[targetStockSlotIndex] = { url: stockUrl, caption: defaultCaption };
        return copy;
      });
      setTargetStockSlotIndex(null);
    } else {
      // Find first empty slot among visible or add to active slots
      const emptyIdx = gallerySlots.findIndex((s) => !s.url);
      if (emptyIdx !== -1) {
        setGallerySlots((prev) => {
          const copy = [...prev];
          copy[emptyIdx] = { url: stockUrl, caption: defaultCaption };
          return copy;
        });
        if (emptyIdx >= visibleSlotCount) {
          setVisibleSlotCount(emptyIdx + 1);
        }
      } else {
        const nextIdx = Math.min(visibleSlotCount, 9);
        setGallerySlots((prev) => {
          const copy = [...prev];
          copy[nextIdx] = { url: stockUrl, caption: defaultCaption };
          return copy;
        });
        setVisibleSlotCount(Math.min(10, visibleSlotCount + 1));
      }
    }
    setShowStockGalleryPicker(false);
  };

  const handleSlotFile = (index: number, file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        const dataUrl = e.target.result as string;
        setGallerySlots((prev) => {
          const updated = [...prev];
          updated[index] = { ...updated[index], url: dataUrl };
          return updated;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSlotRemove = (index: number) => {
    setGallerySlots((prev) => {
      const updated = [...prev];
      updated[index] = { url: "", caption: "" };
      return updated;
    });
  };

  const handleSlotCaptionChange = (index: number, caption: string) => {
    setGallerySlots((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], caption };
      return updated;
    });
  };

  const handleBulkGalleryFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (fileArray.length === 0) return;

    fileArray.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const result = e.target.result as string;
          setGallerySlots((prev) => {
            const updated = [...prev];
            const emptyIdx = updated.findIndex((s) => !s.url);
            if (emptyIdx !== -1) {
              updated[emptyIdx] = { ...updated[emptyIdx], url: result };
              setVisibleSlotCount((currentVisible) => Math.max(currentVisible, emptyIdx + 1));
            }
            return updated;
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Form State for Movie Review
  const [movieTitle, setMovieTitle] = useState("");
  const [director, setDirector] = useState("");
  const [writer, setWriter] = useState("");
  const [verdict, setVerdict] = useState("Must Watch");
  const [synopsis, setSynopsis] = useState("");
  const [reviewImage, setReviewImage] = useState("");
  const [reviewVideo, setReviewVideo] = useState("");
  const [castMembers, setCastMembers] = useState<Array<{ id: string; name: string; character: string; avatar: string }>>([
    { id: "cm-1", name: "", character: "", avatar: "" },
    { id: "cm-2", name: "", character: "", avatar: "" },
    { id: "cm-3", name: "", character: "", avatar: "" }
  ]);
  const [reviewSuccessMessage, setReviewSuccessMessage] = useState<string | null>(null);

  // Form State for Video Reel
  const [reelTitle, setReelTitle] = useState("");
  const [reelVideoUrl, setReelVideoUrl] = useState("");
  const [reelPosterUrl, setReelPosterUrl] = useState("");
  const [reelChannel, setReelChannel] = useState("FlickPulse Reels");
  const [reelSoundTrack, setReelSoundTrack] = useState("Original Movie Score");
  const [reelSuccessMessage, setReelSuccessMessage] = useState<string | null>(null);

  // Form State for Full Image Monetization & Sponsored Post
  const [adTitle, setAdTitle] = useState("");
  const [adSponsorName, setAdSponsorName] = useState("PVR Cinemas / Movie Deals");
  const [adCategory, setAdCategory] = useState<NewsCategory>("Movies & TV Shows");
  const [adImageUrl, setAdImageUrl] = useState("https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=1600");
  const [adGalleryUrls, setAdGalleryUrls] = useState<string[]>([]);
  const [adRedirectUrl, setAdRedirectUrl] = useState("https://example.com/exclusive-cinema-offer");
  const [adCtaText, setAdCtaText] = useState("Get 30% Off Tickets");
  const [adExcerpt, setAdExcerpt] = useState("Exclusive premiere offer for FlickPulse readers. Tap to view tickets, cinema passes, and movie vouchers!");
  const [adSuccessMessage, setAdSuccessMessage] = useState<string | null>(null);
  const [adIsDragging, setAdIsDragging] = useState(false);
  const adFileInputRef = useRef<HTMLInputElement | null>(null);
  const adBulkFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAdImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setAdImageUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdBulkFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (fileArray.length === 0) return;

    fileArray.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const res = e.target.result as string;
          if (idx === 0 && !adImageUrl) {
            setAdImageUrl(res);
          }
          setAdGalleryUrls((prev) => [...prev, res]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Polls State & Form
  const getSyncedPolls = useCallback(() => {
    let delSet = new Set<string>();
    try {
      const savedDel = localStorage.getItem("flickpulse_deleted_poll_ids");
      if (savedDel) {
        const parsedDel = JSON.parse(savedDel);
        if (Array.isArray(parsedDel)) delSet = new Set(parsedDel);
      }
    } catch (e) {}

    let base = DEFAULT_INITIAL_POLLS;
    try {
      const saved = localStorage.getItem("flickpulse_polls");
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) base = parsed;
      }
    } catch (e) {}

    return base.filter((p) => !delSet.has(p.id));
  }, []);

  const [pollsList, setPollsList] = useState<CinemaPoll[]>(() => getSyncedPolls());

  const [pollQuestion, setPollQuestion] = useState("");
  const [pollCategory, setPollCategory] = useState("Fan Battles");
  const [pollBadge, setPollBadge] = useState("Trending Poll");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [pollSuccessMessage, setPollSuccessMessage] = useState<string | null>(null);

  // Custom published articles stored locally and backend synced
  const [customArticles, setCustomArticles] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("flickpulse_published_articles");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let isMounted = true;
    const loadAndSyncArticles = async () => {
      let local: any[] = [];
      try {
        const saved = localStorage.getItem("flickpulse_published_articles");
        if (saved) local = JSON.parse(saved);
      } catch (e) {
        console.warn("Error reading stored articles:", e);
      }

      try {
        const res = await fetch("/api/articles");
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.articles) && data.articles.length > 0) {
            const map = new Map<string, any>();
            data.articles.forEach((a: any) => map.set(a.id, a));
            local.forEach((a: any) => map.set(a.id, a));
            const merged = Array.from(map.values());
            if (isMounted) {
              setCustomArticles(merged);
              localStorage.setItem("flickpulse_published_articles", JSON.stringify(merged));
            }
            return;
          }
        }
      } catch (err) {
        console.warn("Backend API sync on load in AdminDashboardView:", err);
      }

      if (isMounted) {
        setCustomArticles(local);
      }
    };

    loadAndSyncArticles();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const handlePollsSync = () => {
      setPollsList(getSyncedPolls());
    };
    window.addEventListener("flickpulse_polls_updated", handlePollsSync);
    window.addEventListener("storage", handlePollsSync);
    return () => {
      window.removeEventListener("flickpulse_polls_updated", handlePollsSync);
      window.removeEventListener("storage", handlePollsSync);
    };
  }, [getSyncedPolls]);

  const saveArticlesToStorage = async (updated: any[]) => {
    setCustomArticles(updated);
    try {
      localStorage.setItem("flickpulse_published_articles", JSON.stringify(updated));
      window.dispatchEvent(new Event("flickpulse_articles_updated"));
      onArticlesUpdated();
    } catch (e) {
      console.warn("Error saving custom articles:", e);
    }

    // Direct Backend Express API Synchronization
    try {
      if (updated.length > 0) {
        const newlyPublished = updated[0];
        await fetch("/api/articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newlyPublished)
        });
      }
    } catch (err) {
      console.warn("Error syncing article to backend API:", err);
    }
  };

  const savePollsToStorage = (polls: CinemaPoll[]) => {
    setPollsList(polls);
    try {
      localStorage.setItem("flickpulse_polls", JSON.stringify(polls));
      window.dispatchEvent(new Event("flickpulse_polls_updated"));
    } catch (e) {
      console.warn("Error writing polls to storage:", e);
    }
  };

  // 1. Create / Update Standard Cinema Article
  const handleCreateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const cleanTitle = title.trim().slice(0, 300);
    const cleanSummary = summary.trim().slice(0, 256);
    const parsedParagraphs = contentParagraphs.trim()
      ? contentParagraphs
          .split("\n")
          .filter(Boolean)
          .map((p) => p.trim())
      : [cleanSummary || cleanTitle];

    const mainImg = imageUrl.trim() || "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800";

    let updatedList: any[];
    if (editingArticleId) {
      updatedList = customArticles.map((art) => {
        if (art.id === editingArticleId) {
          return {
            ...art,
            title: cleanTitle,
            category,
            categorySlug: category.toLowerCase().replace(/\s+/g, "-"),
            excerpt: cleanSummary || cleanTitle,
            authorName: publisher.trim() || "FlickPulse Desk",
            publisher: publisher.trim() || "FlickPulse Desk",
            imageUrl: mainImg,
            summary: cleanSummary || cleanTitle,
            keyTakeaways: [cleanTitle],
            content: parsedParagraphs,
            galleryImages: articleGalleryUrls.length > 0 ? articleGalleryUrls : art.galleryImages,
            galleryUrls: articleGalleryUrls.length > 0 ? articleGalleryUrls : art.galleryUrls
          };
        }
        return art;
      });
      setSuccessMessage(
        editingArticleId
          ? "Article updated successfully!"
          : sendPushNotification
          ? "Standard article published & Push Notification sent!"
          : "Standard article published successfully!"
      );
    } else {
      const newArticleObj: Article = {
        id: "art-custom-" + Date.now(),
        title: cleanTitle,
        category,
        categorySlug: category.toLowerCase().replace(/\s+/g, "-"),
        excerpt: cleanSummary || cleanTitle,
        authorName: publisher.trim() || "FlickPulse Desk",
        publisher: publisher.trim() || "FlickPulse Desk",
        date: "Just now",
        publishedAt: "Just now",
        views: 1,
        status: "Active",
        imageUrl: mainImg,
        cardType: "article",
        summary: cleanSummary || cleanTitle,
        keyTakeaways: [cleanTitle],
        content: parsedParagraphs,
        galleryImages: articleGalleryUrls,
        galleryUrls: articleGalleryUrls,
        likesCount: 0,
        sharesCount: 0
      };
      updatedList = [newArticleObj, ...customArticles];
      setSuccessMessage(
        sendPushNotification
          ? "Standard article published & Push Notification sent!"
          : "Standard article published successfully!"
      );
    }

    saveArticlesToStorage(updatedList);
    setEditingArticleId(null);
    setTitle("");
    setSummary("");
    setContentParagraphs("");
    setImageUrl("");
    setArticleGalleryUrls([]);

    setTimeout(() => {
      setSuccessMessage(null);
      setActiveTab("manage");
    }, 1200);
  };

  // 1b. Create / Update Full Image Gallery Card
  const handleCreateFullImageGallery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!figTitle.trim()) return;

    const cleanTitle = figTitle.trim().slice(0, 300);
    const cleanSummary = figSummary.trim().slice(0, 256);
    const parsedParagraphs = figContentParagraphs.trim()
      ? figContentParagraphs
          .split("\n")
          .filter(Boolean)
          .map((p) => p.trim())
      : [cleanSummary || cleanTitle];

    const allImages = Array.from(new Set([figImageUrl.trim(), ...figGalleryUrls].filter(Boolean)));
    const mainImg = allImages[0] || "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=1600";

    let updatedList: any[];
    if (editingArticleId) {
      updatedList = customArticles.map((art) => {
        if (art.id === editingArticleId) {
          return {
            ...art,
            title: cleanTitle,
            category: figCategory,
            categorySlug: figCategory.toLowerCase().replace(/\s+/g, "-"),
            excerpt: cleanSummary || cleanTitle,
            authorName: figPublisher.trim() || "FlickPulse Desk",
            publisher: figPublisher.trim() || "FlickPulse Desk",
            imageUrl: mainImg,
            galleryImages: allImages.length > 0 ? allImages : [mainImg],
            galleryUrls: allImages.length > 0 ? allImages : [mainImg],
            summary: cleanSummary || cleanTitle,
            keyTakeaways: [cleanTitle],
            content: parsedParagraphs,
          };
        }
        return art;
      });
      setFigSuccessMessage("Full Image Gallery updated successfully!");
    } else {
      const newArticleObj: Article = {
        id: "art-fullimage-" + Date.now(),
        title: cleanTitle,
        category: figCategory,
        categorySlug: figCategory.toLowerCase().replace(/\s+/g, "-"),
        excerpt: cleanSummary || cleanTitle,
        authorName: figPublisher.trim() || "FlickPulse Desk",
        publisher: figPublisher.trim() || "FlickPulse Desk",
        date: "Just now",
        publishedAt: "Just now",
        views: 1,
        status: "Active",
        imageUrl: mainImg,
        galleryImages: allImages.length > 0 ? allImages : [mainImg],
        cardType: "full_image",
        summary: cleanSummary || cleanTitle,
        keyTakeaways: [cleanTitle],
        content: parsedParagraphs,
        likesCount: 0,
        sharesCount: 0
      };
      updatedList = [newArticleObj, ...customArticles];
      setFigSuccessMessage(
        sendPushNotification
          ? "Full Image Gallery Card published & Push Notification sent!"
          : "Full Image Gallery Card published successfully!"
      );
    }

    saveArticlesToStorage(updatedList);
    setEditingArticleId(null);
    setFigTitle("");
    setFigSummary("");
    setFigContentParagraphs("");
    setFigImageUrl("");
    setFigGalleryUrls([]);

    setTimeout(() => {
      setFigSuccessMessage(null);
      setActiveTab("manage");
    }, 1200);
  };

  // 2. Create Photo Gallery Post
  const handleCreateGallery = (e: React.FormEvent) => {
    e.preventDefault();
    const validSlots = gallerySlots.filter((slot) => slot.url.trim() !== "");
    if (!galleryTitle.trim() || validSlots.length === 0) {
      alert("Please enter a gallery title and upload at least 1 photo into the slots.");
      return;
    }

    const cleanGalleryTitle = galleryTitle.trim().slice(0, 300);
    const cleanGallerySummary = gallerySummary.trim().slice(0, 256) || `${validSlots.length} exclusive photo highlights gallery.`;
    const galleryImages = validSlots.map((s) => s.url);
    const galleryCaptions = validSlots.map((s) => s.caption.trim());

    // Determine main cover & background image based on custom background or first gallery image
    const mainCoverBgImage = galleryCustomBgUrl.trim() || galleryImages[0];

    let updatedList: any[];
    if (editingArticleId) {
      updatedList = customArticles.map((art) => {
        if (art.id === editingArticleId) {
          return {
            ...art,
            title: cleanGalleryTitle,
            excerpt: cleanGallerySummary,
            summary: cleanGallerySummary,
            publisher: galleryPublisher.trim() || "Photo Desk",
            authorName: galleryPublisher.trim() || "Photo Desk",
            imageUrl: mainCoverBgImage,
            bgImageUrl: mainCoverBgImage,
            galleryImages,
            galleryCaptions,
          };
        }
        return art;
      });
      setGallerySuccessMessage("Photo Gallery updated successfully!");
    } else {
      const newGalleryObj = {
        id: "art-gallery-" + Date.now(),
        title: cleanGalleryTitle,
        category: "Celebrity & Pop Culture" as NewsCategory,
        categorySlug: "celebrity-pop-culture",
        excerpt: cleanGallerySummary,
        summary: cleanGallerySummary,
        publisher: galleryPublisher.trim() || "Photo Desk",
        authorName: galleryPublisher.trim() || "Photo Desk",
        author: {
          name: galleryPublisher.trim() || "Photo Desk",
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
          role: "Photo Desk"
        },
        date: "Just now",
        publishedAt: new Date().toISOString(),
        views: 1,
        status: "Active",
        imageUrl: mainCoverBgImage,
        bgImageUrl: mainCoverBgImage,
        galleryImages,
        galleryCaptions,
        cardType: "gallery",
        likes: 12,
        shares: 4
      };
      updatedList = [newGalleryObj, ...customArticles];
      setGallerySuccessMessage(
        sendPushNotification
          ? "Photo Gallery published & Push Notification sent!"
          : "Photo Gallery published successfully!"
      );
    }

    saveArticlesToStorage(updatedList);
    setEditingArticleId(null);
    setGalleryTitle("");
    setGallerySummary("");
    setGalleryCustomBgUrl("");
    setGallerySlots(Array(10).fill(null).map(() => ({ url: "", caption: "" })));
    setVisibleSlotCount(3);

    setTimeout(() => {
      setGallerySuccessMessage(null);
      setActiveTab("manage");
    }, 1200);
  };

  // 3. Create Movie Review Post
  const handleCreateMovieReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movieTitle.trim() || !synopsis.trim()) return;

    const poster = reviewImage.trim() || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=800";
    const video = reviewVideo.trim() || undefined;
    const cleanMovieTitle = movieTitle.trim().slice(0, 300);
    const cleanSynopsis = synopsis.trim();

    const formattedCast = castMembers
      .filter((c) => c.name.trim())
      .map((c) => ({
        name: c.name.trim(),
        character: c.character.trim() || "Lead Role",
        avatar: c.avatar.trim() || undefined
      }));

    const finalCast = formattedCast.length > 0 ? formattedCast : [
      { name: "Main Lead", character: "Lead Role", avatar: "" }
    ];

    const newReviewObj = {
      id: "art-review-" + Date.now(),
      title: `${cleanMovieTitle} Movie Review`.slice(0, 300),
      category: "Movie Reviews",
      categorySlug: "movie-reviews",
      excerpt: cleanSynopsis.slice(0, 300),
      summary: cleanSynopsis,
      authorName: writer.trim() || "Chief Film Critic",
      writer: writer.trim() || undefined,
      date: "Just now",
      publishedAt: new Date().toISOString(),
      views: 1,
      status: "Active",
      imageUrl: poster,
      videoUrl: video,
      cardType: "movie",
      movieTitle: cleanMovieTitle,
      director: director.trim() || "Prominent Director",
      verdict: verdict.trim() || "Recommended",
      movieDetails: {
        rating: 9.0,
        voteCount: "1.2k",
        releaseYear: "2026",
        duration: "2h 30m",
        genres: ["Cinema", "Drama"],
        synopsis: cleanSynopsis,
        languages: ["Malayalam", "Tamil", "Hindi"],
        cast: finalCast,
        director: director.trim() || "Prominent Director",
        writer: writer.trim() || undefined,
        streamingOn: [{ platform: "Cinema Theatres", quality: "4K IMAX" }],
        posterUrl: poster,
        trailerUrl: video
      },
      likes: 24,
      shares: 9
    };

    saveArticlesToStorage([newReviewObj, ...customArticles]);
    setReviewSuccessMessage(
      sendPushNotification
        ? "Movie Review published & Push Notification sent!"
        : "Movie Review published successfully!"
    );

    setMovieTitle("");
    setDirector("");
    setWriter("");
    setSynopsis("");
    setReviewImage("");
    setReviewVideo("");
    setCastMembers([
      { id: "cm-1", name: "", character: "", avatar: "" },
      { id: "cm-2", name: "", character: "", avatar: "" },
      { id: "cm-3", name: "", character: "", avatar: "" }
    ]);

    setTimeout(() => {
      setReviewSuccessMessage(null);
    }, 2000);
  };

  // 4. Create Video Reel Post
  const handleCreateReel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reelTitle.trim() || !reelVideoUrl.trim()) return;

    const newReelObj = {
      id: "art-reel-" + Date.now(),
      title: reelTitle.trim(),
      category: "Cinema News",
      categorySlug: "cinema-news",
      excerpt: reelTitle.trim(),
      authorName: reelChannel.trim() || "FlickPulse Reels",
      date: "Just now",
      views: 150,
      status: "Active",
      imageUrl: reelPosterUrl.trim() || "https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&q=80&w=800",
      videoUrl: reelVideoUrl.trim(),
      cardType: "video",
      soundTrack: reelSoundTrack.trim() || "Original Sound",
      likes: 88,
      shares: 34
    };

    saveArticlesToStorage([newReelObj, ...customArticles]);
    setReelSuccessMessage(
      sendPushNotification
        ? "Video Reel published & Push Notification sent!"
        : "Video Reel published successfully!"
    );

    setReelTitle("");
    setReelVideoUrl("");
    setReelPosterUrl("");

    setTimeout(() => {
      setReelSuccessMessage(null);
    }, 2000);
  };

  // Poll Handlers
  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, ""]);
    }
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const handleUpdatePollOption = (index: number, value: string) => {
    const updated = [...pollOptions];
    updated[index] = value;
    setPollOptions(updated);
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!pollQuestion.trim() || validOptions.length < 2) return;

    const newPoll: CinemaPoll = {
      id: "poll-custom-" + Date.now(),
      question: pollQuestion.trim(),
      category: pollCategory,
      badge: pollBadge.trim() || "Trending Poll",
      totalVotes: 0,
      options: validOptions.map((optText, i) => ({
        id: `opt-custom-${Date.now()}-${i}`,
        text: optText,
        votes: 0
      }))
    };

    const updatedPolls = [newPoll, ...pollsList];
    savePollsToStorage(updatedPolls);

    const newPollCard = {
      id: "art-poll-" + Date.now(),
      title: pollQuestion.trim(),
      category: pollCategory || "Box Office",
      categorySlug: (pollCategory || "box-office").toLowerCase().replace(/\s+/g, "-"),
      excerpt: "Cast your vote in this live cinema fan poll!",
      authorName: "FlickPulse Polls Desk",
      date: "Just now",
      views: 1,
      status: "Active",
      imageUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=800",
      cardType: "poll",
      poll: newPoll,
      likes: 5,
      shares: 1
    };
    saveArticlesToStorage([newPollCard, ...customArticles]);

    setPollSuccessMessage(
      sendPushNotification
        ? "Poll published & Push Notification sent!"
        : "Poll published successfully!"
    );
    setPollQuestion("");
    setPollBadge("Trending Poll");
    setPollOptions(["", ""]);

    setTimeout(() => {
      setPollSuccessMessage(null);
    }, 2000);
  };

  const handleDeletePoll = (pollId: string) => {
    try {
      const savedDel = localStorage.getItem("flickpulse_deleted_poll_ids");
      const delList: string[] = savedDel ? JSON.parse(savedDel) : [];
      if (!delList.includes(pollId)) {
        delList.push(pollId);
        localStorage.setItem("flickpulse_deleted_poll_ids", JSON.stringify(delList));
      }
    } catch (e) {
      console.warn("Error saving deleted poll id:", e);
    }

    const updated = pollsList.filter((p) => p.id !== pollId);
    savePollsToStorage(updated);
  };

  const handleResetPollVotes = (pollId: string) => {
    const updated = pollsList.map((p) => {
      if (p.id !== pollId) return p;
      return {
        ...p,
        totalVotes: 0,
        options: p.options.map((opt) => ({ ...opt, votes: 0 })),
        userVotedOptionId: undefined
      };
    });
    savePollsToStorage(updated);
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      const savedDeleted = localStorage.getItem("flickpulse_deleted_article_ids");
      const deletedArr: string[] = savedDeleted ? JSON.parse(savedDeleted) : [];
      if (!deletedArr.includes(id)) {
        deletedArr.push(id);
        localStorage.setItem("flickpulse_deleted_article_ids", JSON.stringify(deletedArr));
      }
    } catch (e) {
      console.warn("Error saving deleted article id:", e);
    }

    const updatedCustom = customArticles.filter((item) => item.id !== id);
    setCustomArticles(updatedCustom);
    try {
      localStorage.setItem("flickpulse_published_articles", JSON.stringify(updatedCustom));
    } catch (e) {
      console.warn("Error updating custom articles:", e);
    }

    // Call Express backend DELETE API
    try {
      await fetch(`/api/articles/${id}`, { method: "DELETE" });
    } catch (err) {
      console.warn("Error deleting article from backend API:", err);
    }

    window.dispatchEvent(new Event("flickpulse_articles_updated"));
    onArticlesUpdated();
  };

  const handlePublishMonetizedPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adImageUrl.trim() && adGalleryUrls.length === 0) {
      alert("Please upload an image or provide an Image URL for the full image post.");
      return;
    }

    const mainImg = adImageUrl.trim() || adGalleryUrls[0] || "";
    const allGalleryImages = Array.from(new Set([mainImg, ...adGalleryUrls].filter(Boolean)));

    const newAdArticle: Article = {
      id: "monetize-" + Date.now(),
      title: adTitle.trim() || "Full Image Post",
      subtitle: "Full Image Post",
      category: adCategory || "Promoted",
      excerpt: adExcerpt.trim() || "Full image post",
      summary: adExcerpt.trim() || "Full image post",
      authorName: adSponsorName.trim() || "FlickPulse Desk",
      author: {
        name: adSponsorName.trim() || "FlickPulse Desk",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
        role: "Publisher"
      },
      publisher: adSponsorName.trim() || "FlickPulse Desk",
      publishedAt: "Just now",
      readTime: "Live",
      keyTakeaways: ["Full Image"],
      likesCount: 100,
      sharesCount: 50,
      imageUrl: mainImg,
      galleryImages: allGalleryImages.length > 1 ? allGalleryImages : undefined,
      cardType: "monetization",
      redirectUrl: adRedirectUrl.trim(),
      ctaText: adCtaText.trim() || "Visit Link",
      sponsorName: adSponsorName.trim() || "Full Image",
      isSponsored: true,
      content: [adExcerpt.trim() || "Full image post"]
    };

    const updated = [newAdArticle, ...customArticles];
    await saveArticlesToStorage(updated);

    window.dispatchEvent(new Event("flickpulse_articles_updated"));
    onArticlesUpdated();

    setAdSuccessMessage(
      sendPushNotification
        ? "Full Image Monetization Post published & Push Notification sent!"
        : "Full Image Monetization Post successfully published & pushed to feed!"
    );
    setTimeout(() => setAdSuccessMessage(null), 4000);

    setAdTitle("");
    setAdExcerpt("");
  };

  const handleClearAllCustom = () => {
    if (window.confirm("Are you sure you want to permanently delete all published content?")) {
      const allIds = allActiveArticles.map((a) => a.id);
      try {
        const savedDeleted = localStorage.getItem("flickpulse_deleted_article_ids");
        const deletedArr: string[] = savedDeleted ? JSON.parse(savedDeleted) : [];
        const updatedDeleted = Array.from(new Set([...deletedArr, ...allIds]));
        localStorage.setItem("flickpulse_deleted_article_ids", JSON.stringify(updatedDeleted));
        localStorage.removeItem("flickpulse_published_articles");
      } catch (e) {
        console.warn("Error clearing all articles:", e);
      }
      setCustomArticles([]);
      window.dispatchEvent(new Event("flickpulse_articles_updated"));
      onArticlesUpdated();
    }
  };

  // Filtered lists for each item type permanently respecting deletion
  const allActiveArticles = useMemo(() => {
    let deletedIds: string[] = [];
    try {
      const savedDel = localStorage.getItem("flickpulse_deleted_article_ids");
      if (savedDel) {
        const parsed = JSON.parse(savedDel);
        if (Array.isArray(parsed)) deletedIds = parsed;
      }
    } catch (e) {}
    const delSet = new Set(deletedIds);

    const customIds = new Set(customArticles.map((c) => c.id));
    const combined = [...customArticles, ...articles.filter((a) => !customIds.has(a.id))];
    return combined.filter((a) => !delSet.has(a.id));
  }, [customArticles, articles]);

  const totalArticles = allActiveArticles.length;

  const galleryPosts = allActiveArticles.filter((a) => a.cardType === "gallery" || (a.galleryImages && a.galleryImages.length > 0));
  const fullImagePosts = allActiveArticles.filter((a) => a.cardType === "full_image");
  const movieReviewPosts = allActiveArticles.filter((a) => a.cardType === "movie" || a.category === "Movie Reviews");
  const reelPosts = allActiveArticles.filter((a) => a.cardType === "video" || a.categorySlug === "reels" || a.category === "Reels");

  const filteredCustom = allActiveArticles.filter(
    (a) =>
      a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPollVotes = pollsList.reduce((acc, p) => acc + (p.totalVotes || 0), 0);

  // Pinning and Drag and Drop Handlers
  const handlePinPositionChange = async (articleId: string, position: number) => {
    const updated = allActiveArticles.map((art) => {
      if (art.id === articleId) {
        return { ...art, pinPosition: position > 0 ? position : undefined };
      }
      if (position > 0 && art.pinPosition === position) {
        return { ...art, pinPosition: undefined };
      }
      return art;
    });

    setCustomArticles(updated);
    try {
      localStorage.setItem("flickpulse_published_articles", JSON.stringify(updated));
      window.dispatchEvent(new Event("flickpulse_articles_updated"));
      onArticlesUpdated();
    } catch (e) {
      console.warn("Error saving pinned custom articles:", e);
    }
  };

  const handleDragStartItem = (e: React.DragEvent, item: Article) => {
    if (item.pinPosition && item.pinPosition >= 1 && item.pinPosition <= 20) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData("text/plain", item.id);
    setDraggedArticleId(item.id);
  };

  const handleDragOverItem = (e: React.DragEvent, item: Article) => {
    e.preventDefault();
    if (item.pinPosition && item.pinPosition >= 1 && item.pinPosition <= 20) {
      return;
    }
    setDragOverArticleId(item.id);
  };

  const handleDropOnItem = (e: React.DragEvent, targetItem: Article) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("text/plain") || draggedArticleId;
    setDraggedArticleId(null);
    setDragOverArticleId(null);

    if (!draggedId || draggedId === targetItem.id) return;
    if (targetItem.pinPosition && targetItem.pinPosition >= 1 && targetItem.pinPosition <= 20) return;

    const draggedArt = allActiveArticles.find((a) => a.id === draggedId);
    if (!draggedArt || (draggedArt.pinPosition && draggedArt.pinPosition >= 1 && draggedArt.pinPosition <= 20)) return;

    // Reorder unpinned items list
    const unpinnedItems = allActiveArticles.filter((a) => !a.pinPosition || a.pinPosition < 1 || a.pinPosition > 20);
    const dragIdx = unpinnedItems.findIndex((a) => a.id === draggedId);
    const dropIdx = unpinnedItems.findIndex((a) => a.id === targetItem.id);

    if (dragIdx === -1 || dropIdx === -1) return;

    const newUnpinned = [...unpinnedItems];
    const [removed] = newUnpinned.splice(dragIdx, 1);
    newUnpinned.splice(dropIdx, 0, removed);

    const pinnedItems = allActiveArticles.filter((a) => a.pinPosition && a.pinPosition >= 1 && a.pinPosition <= 20);
    const newCombined = [...pinnedItems, ...newUnpinned];

    setCustomArticles(newCombined);
    try {
      localStorage.setItem("flickpulse_published_articles", JSON.stringify(newCombined));
      window.dispatchEvent(new Event("flickpulse_articles_updated"));
      onArticlesUpdated();
    } catch (err) {
      console.warn("Error saving reordered articles:", err);
    }
  };

  const handleOpenEditArticle = (item: Article) => {
    setEditingArticleId(item.id);
    if (item.cardType === "full_image") {
      setFigTitle(item.title || "");
      setFigCategory((item.category as NewsCategory) || "Movies & TV Shows");
      setFigPublisher(item.authorName || item.publisher || "FlickPulse Desk");
      setFigSummary(item.summary || item.excerpt || "");
      setFigImageUrl(item.imageUrl || "");
      setFigGalleryUrls(item.galleryImages || item.galleryUrls || []);
      setFigContentParagraphs(
        Array.isArray(item.content) ? item.content.join("\n") : (item.content || "")
      );
      setActiveTab("full_image_gallery");
    } else if (item.cardType === "gallery") {
      setGalleryTitle(item.title || "");
      setGalleryPublisher(item.authorName || item.publisher || "Photo Desk");
      setGallerySummary(item.summary || item.excerpt || "");
      if (Array.isArray(item.galleryImages || item.galleryUrls)) {
        const imgs = item.galleryImages || item.galleryUrls || [];
        const newSlots = imgs.map((u: string) => ({ url: u, caption: "" }));
        while (newSlots.length < 10) newSlots.push({ url: "", caption: "" });
        setGallerySlots(newSlots);
        setVisibleSlotCount(Math.max(3, imgs.length));
      }
      setActiveTab("gallery");
    } else {
      setTitle(item.title || "");
      setCategory((item.category as NewsCategory) || "Movies & TV Shows");
      setPublisher(item.authorName || item.publisher || "FlickPulse Desk");
      setSummary(item.summary || item.excerpt || "");
      setImageUrl(item.imageUrl || "");
      setArticleGalleryUrls(item.galleryImages || item.galleryUrls || []);
      setContentParagraphs(
        Array.isArray(item.content) ? item.content.join("\n") : (item.content || "")
      );
      setActiveTab("create");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] w-screen h-screen flex flex-col bg-slate-950 overflow-hidden p-0 m-0"
    >
      <div className="w-full h-full max-w-full rounded-none flex overflow-hidden shadow-none bg-white text-slate-800 border-0">
        
        {/* Left Sidebar */}
        <aside className="w-64 flex-shrink-0 bg-slate-50 border-r border-slate-200 flex flex-col justify-between">
          <div>
            {/* Sidebar Header */}
            <div className="p-5 border-b border-slate-200/80 flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
                <LayoutDashboard className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold tracking-tight text-slate-900">FlickPulse</h2>
                <p className="text-[11px] font-medium text-slate-500 font-google-sans">Publishing Dashboard</p>
              </div>
            </div>

            {/* Sidebar Navigation Menu */}
            <nav className="p-3 space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Core Overview
              </div>

              <button
                onClick={() => setActiveTab("overview")}
                className={`w-full px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                  activeTab === "overview"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <BarChart3 className="w-4 h-4" />
                  <span>Overview</span>
                </div>
                {activeTab === "overview" && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
              </button>

              {/* ARTICLE PARENT SECTION */}
              <div className="pt-2">
                <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <FileText className="w-3.5 h-3.5 text-rose-500" />
                    <span>Article</span>
                  </div>
                  <span className="text-[9px] bg-rose-50 text-rose-700 border border-rose-200/80 px-1.5 py-0.5 rounded-md font-extrabold">
                    6 Formats
                  </span>
                </div>

                <div className="pl-2 space-y-1 border-l-2 border-slate-200 ml-3.5 my-1">
                  {/* 1. Standard Article */}
                  <button
                    onClick={() => setActiveTab("create")}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                      activeTab === "create"
                        ? "bg-rose-600 text-white shadow-xs font-bold"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Standard Article</span>
                    </div>
                    {activeTab === "create" && <ChevronRight className="w-3 h-3 opacity-80" />}
                  </button>

                  {/* 2. Full Image Gallery Card */}
                  <button
                    onClick={() => setActiveTab("full_image_gallery")}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                      activeTab === "full_image_gallery"
                        ? "bg-rose-600 text-white shadow-xs font-bold"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
                      <span>Full Image Gallery Card</span>
                    </div>
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        activeTab === "full_image_gallery" ? "bg-white/20 text-white" : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {fullImagePosts.length}
                    </span>
                  </button>

                  {/* 3. Gallery */}
                  <button
                    onClick={() => setActiveTab("gallery")}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                      activeTab === "gallery"
                        ? "bg-rose-600 text-white shadow-xs font-bold"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="w-3.5 h-3.5 text-sky-500" />
                      <span>Gallery</span>
                    </div>
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        activeTab === "gallery" ? "bg-white/20 text-white" : "bg-sky-100 text-sky-800"
                      }`}
                    >
                      {galleryPosts.length}
                    </span>
                  </button>

                  {/* 3. Poll */}
                  <button
                    onClick={() => setActiveTab("polls")}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                      activeTab === "polls"
                        ? "bg-rose-600 text-white shadow-xs font-bold"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Vote className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Poll</span>
                    </div>
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        activeTab === "polls" ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-800"
                      }`}
                    >
                      {pollsList.length}
                    </span>
                  </button>

                  {/* 4. Movie Review */}
                  <button
                    onClick={() => setActiveTab("reviews")}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                      activeTab === "reviews"
                        ? "bg-rose-600 text-white shadow-xs font-bold"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Star className="w-3.5 h-3.5 text-amber-500" />
                      <span>Movie Review</span>
                    </div>
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        activeTab === "reviews" ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {movieReviewPosts.length}
                    </span>
                  </button>

                  {/* 5. Reels */}
                  <button
                    onClick={() => setActiveTab("reels")}
                    className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                      activeTab === "reels"
                        ? "bg-rose-600 text-white shadow-xs font-bold"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Film className="w-3.5 h-3.5 text-rose-500" />
                      <span>Reels</span>
                    </div>
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        activeTab === "reels" ? "bg-white/20 text-white" : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {reelPosts.length}
                    </span>
                  </button>
                </div>
              </div>

              <div className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Management
              </div>

              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab("manage")}
                  className={`w-full px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                    activeTab === "manage"
                      ? "bg-rose-600 text-white shadow-xs font-bold"
                      : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <FileText className="w-4 h-4" />
                    <span>Manage All Content</span>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      activeTab === "manage" ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {customArticles.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("monetization")}
                  className={`w-full px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                    activeTab === "monetization"
                      ? "bg-rose-600 text-white shadow-xs font-bold"
                      : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <DollarSign className="w-4 h-4 text-amber-500" />
                    <span>Monetization & Ads</span>
                  </div>
                  <span
                    className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                      activeTab === "monetization" ? "bg-white/20 text-white" : "bg-amber-100 text-amber-900 font-bold"
                    }`}
                  >
                    PRO
                  </span>
                </button>
              </div>
            </nav>
          </div>

          {/* Sidebar Footer Info */}
          <div className="p-4 border-t border-slate-200/80 bg-slate-100/50">
            <div className="flex items-center space-x-2 text-slate-500 text-[11px] font-medium mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>System Operational</span>
            </div>
            <p className="text-[10px] text-slate-400">Total Feed: {totalArticles} Articles • {pollsList.length} Polls</p>
          </div>
        </aside>

        {/* Right Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          
          {/* Main Top Bar */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
            <div>
              <h1 className="text-base font-bold text-slate-900 capitalize">
                {activeTab === "overview" && "Dashboard Overview"}
                {activeTab === "create" && "Publish New Cinema Article"}
                {activeTab === "full_image_gallery" && "Publish Full Image Gallery Card"}
                {activeTab === "gallery" && "Gallery Posts Management"}
                {activeTab === "polls" && "Cinema Fan Polls & Voting"}
                {activeTab === "reviews" && "Movie Reviews & Ratings"}
                {activeTab === "reels" && "Reels & Short Videos"}
                {activeTab === "monetization" && "Monetization & Ads"}
                {activeTab === "manage" && "Manage All Published Content"}
              </h1>
              <p className="text-xs text-slate-500">
                {activeTab === "overview" && "Real-time content feed stats and analytics"}
                {activeTab === "create" && "Draft and instantly broadcast news to reader feeds"}
                {activeTab === "full_image_gallery" && "Publish full-screen image gallery cards directly to reader feeds"}
                {activeTab === "gallery" && "Create photo grid galleries and manage photo highlights"}
                {activeTab === "polls" && "Create interactive voting cards and manage active audience polls"}
                {activeTab === "reviews" && "Publish film reviews with star ratings, pros/cons, and cast details"}
                {activeTab === "reels" && "Publish vertical short video reels with custom audio tracks"}
                {activeTab === "monetization" && "Publish sponsored and full image monetization cards"}
                {activeTab === "manage" && "Search, inspect, and delete custom published posts"}
              </p>
            </div>

            <div className="flex items-center space-x-2.5">
              {/* Open Front-End Site Link */}
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all text-xs font-bold flex items-center space-x-1.5 border border-slate-200"
                title="Open Front-End website in a new tab"
              >
                <Globe className="w-3.5 h-3.5 text-sky-600" />
                <span className="hidden sm:inline">Open Front-End</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>

              {/* Open Back-End / Admin Link */}
              <a
                href="/?view=admin"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-all text-xs font-bold flex items-center space-x-1.5 shadow-xs"
                title="Open Back-End Admin Dashboard in a new tab"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Open Back-End</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all ml-1"
                title="Close Dashboard"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* View Container */}
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50/40">
            
            {/* TAB: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                
                {/* Stats Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Feed Items</span>
                      <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                        <FileText className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-slate-900">{totalArticles}</div>
                    <p className="text-[11px] text-slate-500 mt-1 flex items-center space-x-1">
                      <TrendingUp className="w-3 h-3 text-emerald-500 inline" />
                      <span>Live on front-end reader</span>
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Photo Galleries</span>
                      <div className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-slate-900">{galleryPosts.length}</div>
                    <p className="text-[11px] text-slate-500 mt-1">Multi-image posts</p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Active Fan Polls</span>
                      <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                        <Vote className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-slate-900">{pollsList.length}</div>
                    <p className="text-[11px] text-slate-500 mt-1">{totalPollVotes.toLocaleString()} votes cast</p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Video Reels</span>
                      <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                        <Film className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-slate-900">{reelPosts.length}</div>
                    <p className="text-[11px] text-slate-500 mt-1">Short video clips</p>
                  </div>
                </div>

                {/* Operations Banner */}
                <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-2xs flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700">
                      <Settings className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">Quick Publishing Shortcuts</h3>
                      <p className="text-[11px] text-slate-500">Create galleries, polls, movie reviews, or short video reels</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setActiveTab("gallery")}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-sky-50 text-sky-700 text-xs font-semibold hover:bg-sky-100 flex items-center space-x-1"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Gallery</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("polls")}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 flex items-center space-x-1"
                    >
                      <Vote className="w-3.5 h-3.5" />
                      <span>Poll</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("reviews")}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100 flex items-center space-x-1"
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>Review</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("reels")}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 flex items-center space-x-1"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>Reels</span>
                    </button>
                  </div>
                </div>

                {/* Live Feed Preview */}
                <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-2xs">
                  <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900">Active Feed Preview</h3>
                    <span className="text-[10px] text-slate-500 font-medium">Top Live Content</span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {articles.slice(0, 5).map((art) => (
                      <div key={art.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50/60 transition-all">
                        <div className="flex items-center space-x-3.5 min-w-0 pr-4">
                          <img
                            src={art.imageUrl}
                            alt={art.title}
                            className="w-11 h-11 rounded-lg object-cover flex-shrink-0 border border-slate-200"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{art.title}</p>
                            <p className="text-[11px] text-slate-500">
                              <span className="font-semibold text-rose-600">{art.category}</span> • {art.publisher || art.authorName}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex-shrink-0">
                          Live
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* TAB: PUBLISH STANDARD ARTICLE */}
            {activeTab === "create" && (() => {
              const articlePreview: Article = {
                id: "preview-art-1",
                title: title.trim() || "Sample Article Headline Title",
                subtitle: "Breaking News Coverage",
                category: category || "Movies & TV Shows",
                categorySlug: (category || "movies").toLowerCase().replace(/\s+/g, "-"),
                summary: summary.trim() || "Article headline summary preview will appear here in real time as you edit the text field...",
                author: {
                  name: publisher.trim() || "FlickPulse Desk",
                  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
                  role: "Senior Editor"
                },
                publisher: publisher.trim() || "FlickPulse Desk",
                publishedAt: "Just now",
                readTime: "2 min read",
                imageUrl: imageUrl || "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800",
                keyTakeaways: ["Key highlight 1", "Key highlight 2"],
                content: contentParagraphs ? contentParagraphs.split("\n\n").filter(Boolean) : ["Sample body content paragraph..."],
                likesCount: 45,
                sharesCount: 12,
                cardType: "article"
              };

              return (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <div className="xl:col-span-7 border border-slate-200 rounded-xl bg-white p-6 shadow-2xs">
                    <form onSubmit={handleCreateArticle} className="space-y-4">
                      
                      {editingArticleId && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Edit3 className="w-4 h-4 text-amber-600" />
                            <span>Editing Existing Article (ID: {editingArticleId})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingArticleId(null);
                              setTitle("");
                              setSummary("");
                              setContentParagraphs("");
                              setImageUrl("");
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 text-[11px] font-bold transition-all"
                          >
                            Cancel Editing
                          </button>
                        </div>
                      )}

                      {successMessage && (
                        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{successMessage}</span>
                        </div>
                      )}

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-slate-700 font-google-sans">Article Title *</label>
                          <span className={`text-[10px] font-bold ${title.length >= 270 ? "text-rose-600 font-extrabold" : "text-slate-400"} font-google-sans transition-colors`}>
                            {title.length} / 300 chars limit {title.length >= 300 ? "(Max limit reached)" : ""}
                          </span>
                        </div>
                        <input
                          type="text"
                          required
                          maxLength={300}
                          value={title}
                          onChange={(e) => setTitle(e.target.value.slice(0, 300))}
                          placeholder="e.g. എമ്പുരാൻ ബോക്സ് ഓഫീസ് പ്രവചനവും ട്രെയിലർ റിലീസ് തീയതിയും..."
                          className={`w-full px-3.5 py-2.5 rounded-xl text-xs border bg-white text-slate-900 outline-none transition-all font-google-sans ${
                            title.length >= 300
                              ? "border-rose-500 bg-rose-50/30 ring-1 ring-rose-500"
                              : title.length >= 270
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-slate-200 focus:border-rose-500"
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Category</label>
                          <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value as NewsCategory)}
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Publisher / Author</label>
                          <input
                            type="text"
                            value={publisher}
                            onChange={(e) => setPublisher(e.target.value)}
                            placeholder="e.g. FlickPulse Desk"
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-slate-700 font-google-sans">Headline Excerpt / Summary *</label>
                          <span className={`text-[10px] font-bold ${summary.length >= 230 ? "text-rose-600 font-extrabold" : "text-slate-400"} font-google-sans transition-colors`}>
                            {summary.length} / 256 chars limit {summary.length >= 256 ? "(Max limit reached)" : ""}
                          </span>
                        </div>
                        <AutoResizingTextarea
                          required
                          rows={6}
                          maxLength={256}
                          value={summary}
                          onChange={(e) => setSummary(e.target.value.slice(0, 256))}
                          placeholder="Headline summary displayed on feed card (stops typing at 256 characters max)..."
                          className={`w-full px-3.5 py-3 rounded-xl text-xs border bg-white text-slate-900 outline-none font-google-sans min-h-[150px] transition-all ${
                            summary.length >= 256
                              ? "border-rose-500 bg-rose-50/30 ring-1 ring-rose-500"
                              : summary.length >= 230
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-slate-200 focus:border-rose-500"
                          }`}
                        />
                      </div>

                      {/* Cover Image Upload */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans flex items-center justify-between">
                          <span>Article Cover Image *</span>
                          <span className="text-[10px] text-slate-400 font-normal">First photo of article</span>
                        </label>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="image/*"
                          className="hidden"
                        />

                        {imageUrl ? (
                          <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between">
                            <div className="flex items-center space-x-3 min-w-0 pr-3">
                              <img
                                src={imageUrl}
                                alt="Selected article image"
                                className="w-14 h-14 rounded-lg object-cover border border-slate-200 flex-shrink-0 bg-white"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-800 truncate font-google-sans">Cover Image Attached</p>
                                <p className="text-[11px] text-emerald-600 font-semibold flex items-center space-x-1 mt-0.5 font-google-sans">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Ready for article card</span>
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setImageUrl("")}
                              className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all text-xs font-semibold flex items-center space-x-1 font-google-sans"
                              title="Remove Image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        ) : (
                          <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                              isDragging
                                ? "border-rose-500 bg-rose-50/50 scale-[0.99]"
                                : "border-slate-300 bg-slate-50/60 hover:bg-slate-100/70 hover:border-slate-400"
                            }`}
                          >
                            <div className="flex flex-col items-center justify-center space-y-2">
                              <div className="p-3 rounded-full bg-rose-50 text-rose-600">
                                <Upload className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-800 font-google-sans">
                                  Click to browse local cover image or drag & drop here
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5 font-google-sans">
                                  Select JPEG, PNG, WEBP, or GIF directly from your device
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-slate-700 font-google-sans">
                            Full Article Paragraphs (Max 1,200 chars total)
                          </label>
                          <span className={`text-[10px] font-bold ${contentParagraphs.length >= 1150 ? "text-rose-600" : "text-slate-400"} font-google-sans`}>
                            {contentParagraphs.length} / 1200 chars limit
                          </span>
                        </div>
                        <AutoResizingTextarea
                          rows={12}
                          maxLength={1200}
                          value={contentParagraphs}
                          onChange={(e) => setContentParagraphs(e.target.value.slice(0, 1200))}
                          placeholder="Enter full article story paragraphs here (stops typing at 1,200 characters max)..."
                          className="w-full px-3.5 py-3 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans min-h-[260px]"
                        />
                      </div>

                      {/* Push Notification Tick Toggle */}
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 shrink-0">
                            <Bell className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800 font-google-sans">Send Instant Push Notification</p>
                            <p className="text-[10px] text-slate-500 font-medium font-google-sans">Alert subscribers on mobile & web upon publishing</p>
                          </div>
                        </div>
                        <label className="relative flex items-center cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={sendPushNotification}
                            onChange={(e) => setSendPushNotification(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-5 h-5 rounded-md border-2 border-slate-300 peer-checked:border-rose-600 peer-checked:bg-rose-600 flex items-center justify-center transition-all shadow-2xs">
                            <Check className={`w-3.5 h-3.5 text-white transition-opacity ${sendPushNotification ? "opacity-100" : "opacity-0"}`} />
                          </div>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2 font-google-sans cursor-pointer active:scale-[0.99]"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Publish Standard Article</span>
                      </button>
                    </form>
                  </div>

                  <div className="xl:col-span-5 flex flex-col items-center sticky top-6">
                    <LiveDeviceEmulator article={articlePreview} themeConfig={themeConfig} titleLabel="Article Emulator" />
                  </div>
                </div>
              );
            })()}

            {/* TAB: PUBLISH FULL IMAGE GALLERY CARD */}
            {activeTab === "full_image_gallery" && (() => {
              const allPreviewFigImgs = Array.from(new Set([figImageUrl, ...figGalleryUrls].filter(Boolean)));

              const figPreviewArticle: Article = {
                id: "preview-fig-1",
                title: figTitle.trim() || "Full Image Gallery Headline Title",
                subtitle: "Full Image Gallery",
                category: figCategory || "Movies & TV Shows",
                categorySlug: (figCategory || "movies").toLowerCase().replace(/\s+/g, "-"),
                summary: figSummary.trim() || "Full image gallery summary preview will appear here...",
                author: {
                  name: figPublisher.trim() || "FlickPulse Desk",
                  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
                  role: "Photo Desk"
                },
                publisher: figPublisher.trim() || "FlickPulse Desk",
                publishedAt: "Just now",
                readTime: "Live",
                imageUrl: allPreviewFigImgs[0] || "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600",
                galleryImages: allPreviewFigImgs.length > 0 ? allPreviewFigImgs : ["https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600"],
                keyTakeaways: ["Full Image Gallery"],
                content: figContentParagraphs ? figContentParagraphs.split("\n\n").filter(Boolean) : ["Sample body content paragraph..."],
                likesCount: 92,
                sharesCount: 38,
                cardType: "full_image"
              };

              return (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <div className="xl:col-span-7 border border-slate-200 rounded-xl bg-white p-6 shadow-2xs">
                    <form onSubmit={handleCreateFullImageGallery} className="space-y-4">
                      
                      {figSuccessMessage && (
                        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 font-google-sans">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{figSuccessMessage}</span>
                        </div>
                      )}

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-slate-700 font-google-sans">Gallery Title *</label>
                          <span className={`text-[10px] font-bold ${figTitle.length >= 270 ? "text-rose-600 font-extrabold" : "text-slate-400"} font-google-sans transition-colors`}>
                            {figTitle.length} / 300 chars limit {figTitle.length >= 300 ? "(Max limit reached)" : ""}
                          </span>
                        </div>
                        <input
                          type="text"
                          required
                          maxLength={300}
                          value={figTitle}
                          onChange={(e) => setFigTitle(e.target.value.slice(0, 300))}
                          placeholder="e.g. എമ്പുരാൻ എക്സ്ക്ലൂസീവ് 4K സ്റ്റില്ലുകളും ഹൈലൈറ്റുകളും..."
                          className={`w-full px-3.5 py-2.5 rounded-xl text-xs border bg-white text-slate-900 outline-none transition-all font-google-sans ${
                            figTitle.length >= 300
                              ? "border-rose-500 bg-rose-50/30 ring-1 ring-rose-500"
                              : figTitle.length >= 270
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-slate-200 focus:border-rose-500"
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Category</label>
                          <select
                            value={figCategory}
                            onChange={(e) => setFigCategory(e.target.value as NewsCategory)}
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Publisher / Author</label>
                          <input
                            type="text"
                            value={figPublisher}
                            onChange={(e) => setFigPublisher(e.target.value)}
                            placeholder="e.g. FlickPulse Desk"
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-slate-700 font-google-sans">Headline Excerpt / Summary *</label>
                          <span className={`text-[10px] font-bold ${figSummary.length >= 230 ? "text-rose-600 font-extrabold" : "text-slate-400"} font-google-sans transition-colors`}>
                            {figSummary.length} / 256 chars limit {figSummary.length >= 256 ? "(Max limit reached)" : ""}
                          </span>
                        </div>
                        <AutoResizingTextarea
                          required
                          rows={4}
                          maxLength={256}
                          value={figSummary}
                          onChange={(e) => setFigSummary(e.target.value.slice(0, 256))}
                          placeholder="Summary displayed on full image gallery card..."
                          className={`w-full px-3.5 py-3 rounded-xl text-xs border bg-white text-slate-900 outline-none font-google-sans min-h-[120px] transition-all ${
                            figSummary.length >= 256
                              ? "border-rose-500 bg-rose-50/30 ring-1 ring-rose-500"
                              : figSummary.length >= 230
                              ? "border-rose-400 focus:border-rose-500"
                              : "border-slate-200 focus:border-rose-500"
                          }`}
                        />
                      </div>

                      {/* Main Cover Image Upload */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans flex items-center justify-between">
                          <span>Primary Image *</span>
                          <span className="text-[10px] text-slate-400 font-normal">First full-bleed photo</span>
                        </label>
                        <input
                          type="file"
                          ref={figFileInputRef}
                          onChange={handleFigFileChange}
                          accept="image/*"
                          className="hidden"
                        />

                        {figImageUrl ? (
                          <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between">
                            <div className="flex items-center space-x-3 min-w-0 pr-3">
                              <img
                                src={figImageUrl}
                                alt="Selected main image"
                                className="w-14 h-14 rounded-lg object-cover border border-slate-200 flex-shrink-0 bg-white"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-800 truncate font-google-sans">Primary Image Attached</p>
                                <p className="text-[11px] text-emerald-600 font-semibold flex items-center space-x-1 mt-0.5 font-google-sans">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Ready for full image card</span>
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setFigImageUrl("")}
                              className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all text-xs font-semibold flex items-center space-x-1 font-google-sans"
                              title="Remove Image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        ) : (
                          <div
                            onDragOver={handleFigDragOver}
                            onDragLeave={handleFigDragLeave}
                            onDrop={handleFigDrop}
                            onClick={() => figFileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                              figIsDragging
                                ? "border-rose-500 bg-rose-50/50 scale-[0.99]"
                                : "border-slate-300 bg-slate-50/60 hover:bg-slate-100/70 hover:border-slate-400"
                            }`}
                          >
                            <div className="flex flex-col items-center justify-center space-y-2">
                              <div className="p-3 rounded-full bg-rose-50 text-rose-600">
                                <Upload className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-800 font-google-sans">
                                  Click to browse main image or drag & drop here
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5 font-google-sans">
                                  Select JPEG, PNG, WEBP, or GIF
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Bulk Gallery Images */}
                      <div className="p-4 rounded-2xl bg-rose-50/40 border border-rose-200/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-slate-900 font-google-sans flex items-center space-x-1.5">
                            <ImageIcon className="w-4 h-4 text-rose-600" />
                            <span>Additional Gallery Photos ({figGalleryUrls.length} / 10 Attached)</span>
                          </label>

                          {figGalleryUrls.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setFigGalleryUrls([])}
                              className="text-[11px] font-bold text-rose-600 hover:text-rose-700 font-google-sans flex items-center space-x-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Clear All</span>
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 font-google-sans">
                          Attach up to 10 photos for readers to swipe through in full-screen gallery view.
                        </p>

                        <div className="flex items-center space-x-2">
                          <input
                            type="file"
                            ref={figBulkFileInputRef}
                            multiple
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                handleFigBulkFiles(e.target.files);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => figBulkFileInputRef.current?.click()}
                            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-xs transition-all cursor-pointer font-google-sans shrink-0"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Bulk Photos</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (figGalleryUrls.length >= 10) {
                                alert("Maximum 10 images allowed.");
                                return;
                              }
                              const url = prompt(`Enter photo URL (${figGalleryUrls.length + 1} of 10):`);
                              if (url && url.trim()) {
                                setFigGalleryUrls((prev) => [...prev, url.trim()].slice(0, 10));
                              }
                            }}
                            className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-rose-400 text-slate-800 font-bold text-xs flex items-center space-x-1 font-google-sans"
                          >
                            <span>+ Add Photo URL</span>
                          </button>
                        </div>

                        {/* 10 Gallery Image Grid Slots Preview */}
                        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-1">
                          {Array.from({ length: 10 }).map((_, slotIdx) => {
                            const imgUrl = figGalleryUrls[slotIdx];
                            return (
                              <div
                                key={slotIdx}
                                className={`relative aspect-square rounded-xl overflow-hidden border transition-all flex items-center justify-center ${
                                  imgUrl
                                    ? "border-rose-400 bg-black/80 group"
                                    : "border-dashed border-rose-200 bg-rose-50/50 hover:bg-rose-100/50"
                                }`}
                              >
                                {imgUrl ? (
                                  <>
                                    <img
                                      src={imgUrl}
                                      alt={`Gallery photo ${slotIdx + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                    <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded bg-black/75 text-[9px] font-bold text-white font-google-sans">
                                      #{slotIdx + 1}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFigGalleryUrls((prev) =>
                                          prev.filter((_, i) => i !== slotIdx)
                                        )
                                      }
                                      className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-rose-600 text-white hover:bg-rose-700 transition-all opacity-0 group-hover:opacity-100"
                                      title="Remove photo"
                                    >
                                      <X className="w-2.5 h-2.5" />
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const url = prompt(`Enter URL for Photo #${slotIdx + 1}:`);
                                      if (url && url.trim()) {
                                        setFigGalleryUrls((prev) => {
                                          const updated = [...prev];
                                          updated[slotIdx] = url.trim();
                                          return updated.slice(0, 10);
                                        });
                                      }
                                    }}
                                    className="w-full h-full flex flex-col items-center justify-center p-1 text-[10px] font-bold text-rose-400 hover:text-rose-600 font-google-sans"
                                    title={`Add Photo #${slotIdx + 1}`}
                                  >
                                    <span>#{slotIdx + 1}</span>
                                    <span className="text-[12px] leading-none">+</span>
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Content Paragraphs */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Article Detail Paragraphs</label>
                        <AutoResizingTextarea
                          rows={4}
                          value={figContentParagraphs}
                          onChange={(e) => setFigContentParagraphs(e.target.value)}
                          placeholder="Optional extended article paragraphs (separate paragraphs with blank lines)..."
                          className="w-full px-3.5 py-3 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans min-h-[100px]"
                        />
                      </div>

                      {/* Push Notification Tick Toggle */}
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 shrink-0">
                            <Bell className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800 font-google-sans">Send Instant Push Notification</p>
                            <p className="text-[10px] text-slate-500 font-medium font-google-sans">Alert subscribers on mobile & web upon publishing</p>
                          </div>
                        </div>
                        <label className="relative flex items-center cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={sendPushNotification}
                            onChange={(e) => setSendPushNotification(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-5 h-5 rounded-md border-2 border-slate-300 peer-checked:border-rose-600 peer-checked:bg-rose-600 flex items-center justify-center transition-all shadow-2xs">
                            <Check className={`w-3.5 h-3.5 text-white transition-opacity ${sendPushNotification ? "opacity-100" : "opacity-0"}`} />
                          </div>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer font-google-sans active:scale-[0.99]"
                      >
                        <ImageIcon className="w-4 h-4" />
                        <span>Publish Full Image Gallery Card</span>
                      </button>

                    </form>
                  </div>

                  <div className="xl:col-span-5 flex flex-col items-center sticky top-6">
                    <LiveDeviceEmulator
                      article={figPreviewArticle}
                      themeConfig={themeConfig}
                      titleLabel="Full Image Gallery Preview"
                    />
                  </div>
                </div>
              );
            })()}

            {/* TAB: 1. GALLERY MANAGEMENT */}
            {activeTab === "gallery" && (() => {
              const activeSlots = gallerySlots.slice(0, visibleSlotCount).filter((s) => s.url);
              const validGalleryUrls = activeSlots.map((s) => s.url);
              const validGalleryCaptions = activeSlots.map((s) => s.caption);
              const mainBgUrl = galleryCustomBgUrl.trim() || validGalleryUrls[0] || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800";

              const galleryPreview: Article = {
                id: "preview-gal-1",
                title: galleryTitle.trim() || "Photo Gallery Title Preview",
                subtitle: "Exclusive Photo Collection",
                category: "Celebrity & Pop Culture",
                categorySlug: "celebrity-pop-culture",
                summary: gallerySummary.trim() || `${validGalleryUrls.length || 3} photo highlights gallery carousel.`,
                author: {
                  name: galleryPublisher.trim() || "Photo Desk",
                  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
                  role: "Staff Photographer"
                },
                publisher: galleryPublisher.trim() || "Photo Desk",
                publishedAt: "Just now",
                readTime: "1 min view",
                imageUrl: mainBgUrl,
                galleryImages: validGalleryUrls.length > 0 ? validGalleryUrls : [
                  "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800",
                  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800",
                  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800"
                ],
                galleryCaptions: validGalleryCaptions,
                keyTakeaways: ["High resolution photos"],
                content: ["Exclusive photo gallery coverage."],
                likesCount: 89,
                sharesCount: 31,
                cardType: "gallery"
              };

              return (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <div className="xl:col-span-7 space-y-6">
                    {/* Create Gallery Form */}
                    <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                          <h3 className="text-xs font-bold text-slate-900 font-google-sans">Publish Photo Gallery</h3>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium font-google-sans">Broadcasts photo carousel cards</span>
                      </div>

                      {gallerySuccessMessage && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 font-google-sans">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{gallerySuccessMessage}</span>
                        </div>
                      )}

                      <form onSubmit={handleCreateGallery} className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-slate-700 font-google-sans">Gallery Title *</label>
                            <span className={`text-[10px] font-bold ${galleryTitle.length >= 270 ? "text-rose-600 font-extrabold" : "text-slate-400"} font-google-sans transition-colors`}>
                              {galleryTitle.length} / 300 chars limit {galleryTitle.length >= 300 ? "(Max limit reached)" : ""}
                            </span>
                          </div>
                          <input
                            type="text"
                            required
                            maxLength={300}
                            value={galleryTitle}
                            onChange={(e) => setGalleryTitle(e.target.value.slice(0, 300))}
                            placeholder="e.g. എമ്പുരാൻ ഷൂട്ടിംഗ് ലൊക്കേഷനിൽ നിന്നുള്ള അപൂർവ്വ ചിത്രങ്ങൾ..."
                            className={`w-full px-3.5 py-2.5 rounded-xl text-xs border bg-white text-slate-900 outline-none transition-all font-google-sans ${
                              galleryTitle.length >= 300
                                ? "border-rose-500 bg-rose-50/30 ring-1 ring-rose-500"
                                : galleryTitle.length >= 270
                                ? "border-rose-400 focus:border-rose-500"
                                : "border-slate-200 focus:border-rose-500"
                            }`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Publisher Name</label>
                          <input
                            type="text"
                            value={galleryPublisher}
                            onChange={(e) => setGalleryPublisher(e.target.value)}
                            placeholder="e.g. Photo Desk, FlickPulse Gallery"
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-sky-500 font-google-sans"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-slate-700 font-google-sans">Gallery Summary *</label>
                            <span className={`text-[10px] font-bold ${gallerySummary.length >= 230 ? "text-rose-600 font-extrabold" : "text-slate-400"} font-google-sans transition-colors`}>
                              {gallerySummary.length} / 256 chars limit {gallerySummary.length >= 256 ? "(Max limit reached)" : ""}
                            </span>
                          </div>
                          <AutoResizingTextarea
                            rows={6}
                            maxLength={256}
                            value={gallerySummary}
                            onChange={(e) => setGallerySummary(e.target.value.slice(0, 256))}
                            placeholder="Brief summary of photo collection (stops typing at 256 characters max)..."
                            className={`w-full px-3.5 py-3 rounded-xl text-xs border bg-white text-slate-900 outline-none font-google-sans min-h-[150px] transition-all ${
                              gallerySummary.length >= 256
                                ? "border-rose-500 bg-rose-50/30 ring-1 ring-rose-500"
                                : gallerySummary.length >= 230
                                ? "border-rose-400 focus:border-sky-500"
                                : "border-slate-200 focus:border-sky-500"
                            }`}
                          />
                        </div>

                        {/* Custom Gallery Background Upload */}
                        <div className="p-3.5 rounded-2xl bg-sky-50/50 border border-sky-200/80 space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-bold text-slate-800 font-google-sans flex items-center space-x-1.5">
                              <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                              <span>Upload Custom Background for Gallery (Optional)</span>
                            </label>
                            {galleryCustomBgUrl && (
                              <button
                                type="button"
                                onClick={() => setGalleryCustomBgUrl("")}
                                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 font-google-sans flex items-center space-x-1"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Remove BG</span>
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 font-google-sans">
                            Upload or paste an image link to use as the fixed background for this photo gallery card.
                          </p>

                          <div className="flex items-center space-x-2">
                            <input
                              type="file"
                              ref={galleryCustomBgFileRef}
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handleGalleryCustomBgFile(e.target.files[0]);
                                }
                              }}
                              accept="image/*"
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => galleryCustomBgFileRef.current?.click()}
                              className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-xs transition-all cursor-pointer font-google-sans shrink-0"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload Custom BG</span>
                            </button>

                            <input
                              type="url"
                              value={galleryCustomBgUrl}
                              onChange={(e) => setGalleryCustomBgUrl(e.target.value)}
                              placeholder="Or paste custom background image URL (https://...)"
                              className="flex-1 px-3.5 py-2 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-sky-500 font-google-sans"
                            />
                          </div>

                          {galleryCustomBgUrl && (
                            <div className="mt-2 relative rounded-xl overflow-hidden border border-sky-300 aspect-3/1 bg-black/10">
                              <img
                                src={galleryCustomBgUrl}
                                alt="Custom Gallery Background Preview"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>

                        {/* Separate Image Upload Slots (3 Initial, Plus Button to Add More) */}
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <label className="block text-xs font-bold text-slate-800 font-google-sans">
                                Upload Gallery Photos ({gallerySlots.slice(0, visibleSlotCount).filter((s) => s.url).length} / {visibleSlotCount} Fields Active)
                              </label>
                              <p className="text-[11px] text-slate-500 font-google-sans">
                                Upload photos and add optional captions for each gallery slide.
                              </p>
                            </div>

                            <div className="flex items-center space-x-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setTargetStockSlotIndex(null);
                                  setShowStockGalleryPicker(true);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-all text-xs font-bold flex items-center space-x-1.5 border border-indigo-200 font-google-sans"
                              >
                                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                                <span>Browse High-Res Stills</span>
                              </button>

                              <input
                                type="file"
                                ref={bulkFileInputRef}
                                onChange={(e) => {
                                  if (e.target.files) handleBulkGalleryFiles(e.target.files);
                                }}
                                accept="image/*"
                                multiple
                                className="hidden"
                              />
                              <button
                                type="button"
                                onClick={() => bulkFileInputRef.current?.click()}
                                className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 transition-all text-xs font-bold flex items-center space-x-1.5 border border-sky-200 font-google-sans"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                <span>Bulk Upload</span>
                              </button>

                              {gallerySlots.some((s) => s.url) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setGallerySlots(Array(10).fill(null).map(() => ({ url: "", caption: "" })));
                                    setVisibleSlotCount(3);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all text-xs font-bold flex items-center space-x-1 font-google-sans"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Reset Fields</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Active Upload Slots Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {gallerySlots.slice(0, visibleSlotCount).map((slot, idx) => (
                              <div
                                key={idx}
                                className={`p-3 rounded-2xl border transition-all ${
                                  slot.url
                                    ? "border-sky-200 bg-sky-50/20"
                                    : "border-slate-200 bg-slate-50/70 hover:border-slate-300"
                                }`}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-extrabold text-slate-800 flex items-center space-x-1.5 font-google-sans">
                                    <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[10px] flex items-center justify-center font-bold font-google-sans">
                                      {idx + 1}
                                    </span>
                                    <span>Photo #{idx + 1}</span>
                                  </span>
                                </div>

                                {slot.url ? (
                                  <div className="space-y-2">
                                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-black/5 aspect-video sm:aspect-2/1">
                                      <img
                                        src={slot.url}
                                        alt={`Slot #${idx + 1}`}
                                        className="w-full h-full object-cover"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleSlotRemove(idx)}
                                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white shadow-md transition-all text-xs font-semibold flex items-center space-x-1 font-google-sans"
                                        title="Remove Image"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Remove</span>
                                      </button>
                                    </div>

                                    <div>
                                      <input
                                        type="text"
                                        value={slot.caption}
                                        onChange={(e) => handleSlotCaptionChange(idx, e.target.value)}
                                        placeholder={`Optional caption for Photo #${idx + 1}...`}
                                        className="w-full px-3 py-1.5 rounded-lg text-xs border border-slate-200 bg-white text-slate-800 outline-none focus:border-sky-500 font-google-sans"
                                      />
                                    </div>
                                  </div>
                                ) : (
                                  <div
                                    onDragOver={(e) => {
                                      e.preventDefault();
                                      setDraggingSlotIndex(idx);
                                    }}
                                    onDragLeave={(e) => {
                                      e.preventDefault();
                                      if (draggingSlotIndex === idx) setDraggingSlotIndex(null);
                                    }}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      setDraggingSlotIndex(null);
                                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                        handleSlotFile(idx, e.dataTransfer.files[0]);
                                      }
                                    }}
                                    className={`border-2 border-dashed rounded-xl p-3.5 text-center transition-all ${
                                      draggingSlotIndex === idx
                                        ? "border-sky-500 bg-sky-100/50 scale-[0.99]"
                                        : "border-slate-300 bg-white hover:bg-slate-100/70 hover:border-slate-400"
                                    }`}
                                  >
                                    <input
                                      type="file"
                                      id={`slot-file-input-${idx}`}
                                      accept="image/*"
                                      onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                          handleSlotFile(idx, e.target.files[0]);
                                        }
                                      }}
                                      className="hidden"
                                    />
                                    <label
                                      htmlFor={`slot-file-input-${idx}`}
                                      className="flex flex-col items-center justify-center space-y-1 cursor-pointer font-google-sans"
                                    >
                                      <div className="p-1.5 rounded-full bg-slate-100 text-slate-600">
                                        <Upload className="w-3.5 h-3.5" />
                                      </div>
                                      <p className="text-xs font-bold text-slate-700">
                                        Browse Photo #{idx + 1} or Drop Here
                                      </p>
                                      <p className="text-[10px] text-slate-400">Select JPEG, PNG, WEBP</p>
                                    </label>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* Plus Button to Add More Photo Slots up to 10 */}
                          {visibleSlotCount < 10 && (
                            <button
                              type="button"
                              onClick={() => setVisibleSlotCount((prev) => Math.min(10, prev + 1))}
                              className="w-full py-2.5 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50/60 hover:bg-sky-100 text-sky-700 font-bold text-xs transition-all flex items-center justify-center space-x-2 font-google-sans"
                            >
                              <Plus className="w-4 h-4 text-sky-600" />
                              <span>Add More Photo Slot ({visibleSlotCount} / 10 active)</span>
                            </button>
                          )}
                        </div>

                        {/* Push Notification Tick Toggle */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 shrink-0">
                              <Bell className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 font-google-sans">Send Instant Push Notification</p>
                              <p className="text-[10px] text-slate-500 font-medium font-google-sans">Alert subscribers on mobile & web upon publishing</p>
                            </div>
                          </div>
                          <label className="relative flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={sendPushNotification}
                              onChange={(e) => setSendPushNotification(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-5 h-5 rounded-md border-2 border-slate-300 peer-checked:border-rose-600 peer-checked:bg-rose-600 flex items-center justify-center transition-all shadow-2xs">
                              <Check className={`w-3.5 h-3.5 text-white transition-opacity ${sendPushNotification ? "opacity-100" : "opacity-0"}`} />
                            </div>
                          </label>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2 font-google-sans"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Publish Photo Gallery</span>
                        </button>
                      </form>
                    </div>

                    {/* Published Galleries List */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5 font-google-sans">
                        <ImageIcon className="w-4 h-4 text-sky-600" />
                        <span>Active Photo Galleries ({galleryPosts.length})</span>
                      </h3>

                      {galleryPosts.length === 0 ? (
                        <div className="text-center py-10 border border-slate-200 rounded-xl bg-white space-y-1 font-google-sans">
                          <p className="text-xs font-semibold text-slate-500">No custom photo galleries published yet.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {galleryPosts.map((post) => (
                            <div key={post.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3">
                              <div className="flex items-center justify-between font-google-sans">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-100">
                                  {post.category}
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium">
                                  {post.galleryImages?.length || 1} Photos
                                </span>
                              </div>

                              <h4 className="text-xs font-bold text-slate-900 font-google-sans">{post.title}</h4>

                              {/* Preview Thumbnail Grid */}
                              <div className="grid grid-cols-3 gap-1.5 rounded-lg overflow-hidden border border-slate-100">
                                {(post.galleryImages || [post.imageUrl]).slice(0, 3).map((imgUrl: string, i: number) => (
                                  <img
                                    key={i}
                                    src={imgUrl}
                                    alt="Gallery preview"
                                    className="w-full h-16 object-cover bg-slate-100"
                                  />
                                ))}
                              </div>

                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-google-sans">
                                <span className="text-[10px] text-slate-400">{post.authorName}</span>
                                <button
                                  onClick={() => handleDeleteArticle(post.id)}
                                  className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-md hover:bg-rose-50"
                                >
                                  Delete Gallery
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Live Phone Emulator Column */}
                  <div className="xl:col-span-5 flex flex-col items-center">
                    <LiveDeviceEmulator article={galleryPreview} themeConfig={themeConfig} titleLabel="Gallery Emulator" />
                  </div>
                </div>
              );
            })()}

            {/* TAB: 2. POLLS & VOTING MANAGEMENT */}
            {activeTab === "polls" && (() => {
              const pollPreview: Article = {
                id: "preview-poll-1",
                title: pollQuestion.trim() || "Which director's next project has the highest hype?",
                subtitle: "Reader Opinion Poll",
                category: "Celebrity & Pop Culture",
                categorySlug: "fan-vote",
                summary: "Vote now and see live reader results!",
                author: {
                  name: "Fan Zone",
                  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
                  role: "Community Poll"
                },
                publisher: "Fan Zone Desk",
                publishedAt: "Just now",
                readTime: "1 min vote",
                imageUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800",
                keyTakeaways: ["Interactive Community Poll"],
                content: ["Vote for your choice below!"],
                likesCount: 120,
                sharesCount: 45,
                poll: {
                  id: "poll-preview-1",
                  question: pollQuestion.trim() || "Which director's next project has the highest hype?",
                  badge: pollBadge.trim() || "Trending Poll",
                  options: pollOptions.map((opt, i) => ({ id: `opt-${i}`, text: opt || `Choice ${i + 1}`, votes: (i + 1) * 35 })),
                  totalVotes: pollOptions.length * 45
                },
                cardType: "poll"
              };

              return (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start font-google-sans">
                  <div className="xl:col-span-7 space-y-6">
                    {/* Create New Poll Card */}
                    <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                            <Vote className="w-4 h-4" />
                          </div>
                          <h3 className="text-xs font-bold text-slate-900 font-google-sans">Create New Fan Poll</h3>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium font-google-sans">Broadcasts to reader feed instantly</span>
                      </div>

                      {pollSuccessMessage && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 font-google-sans">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{pollSuccessMessage}</span>
                        </div>
                      )}

                      <form onSubmit={handleCreatePoll} className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-slate-700 font-google-sans">Poll Question *</label>
                            <span className={`text-[10px] font-bold ${pollQuestion.length >= 90 ? "text-indigo-600" : "text-slate-400"} font-google-sans`}>
                              {pollQuestion.length} / 100 chars limit
                            </span>
                          </div>
                          <input
                            type="text"
                            required
                            maxLength={100}
                            value={pollQuestion}
                            onChange={(e) => setPollQuestion(e.target.value.slice(0, 100))}
                            placeholder="e.g. മലയാള സിനിമയിൽ ഈ വർഷം ഏറ്റവും പ്രതീക്ഷയുള്ള ചിത്രം ഏതാണ്?"
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 transition-all font-google-sans"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Badge Tag</label>
                          <input
                            type="text"
                            value={pollBadge}
                            onChange={(e) => setPollBadge(e.target.value)}
                            placeholder="e.g. Trending Poll, Fan Vote"
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-indigo-500 font-google-sans"
                          />
                        </div>

                        {/* Poll Options Inputs */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-bold text-slate-700 font-google-sans">Voting Choices (Min 2, Max 5)</label>
                            {pollOptions.length < 5 && (
                              <button
                                type="button"
                                onClick={handleAddPollOption}
                                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center space-x-1 font-google-sans"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add Choice</span>
                              </button>
                            )}
                          </div>

                          {pollOptions.map((optText, i) => (
                            <div key={i} className="flex items-center space-x-2">
                              <span className="text-xs font-bold text-slate-400 w-5 text-center font-google-sans">{i + 1}.</span>
                              <input
                                type="text"
                                required
                                value={optText}
                                onChange={(e) => handleUpdatePollOption(i, e.target.value)}
                                placeholder={`Choice ${i + 1} text`}
                                className="flex-1 px-3.5 py-2 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-indigo-500 font-google-sans"
                              />
                              {pollOptions.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemovePollOption(i)}
                                  className="p-2 text-slate-400 hover:text-rose-600 transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Push Notification Tick Toggle */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 shrink-0">
                              <Bell className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 font-google-sans">Send Instant Push Notification</p>
                              <p className="text-[10px] text-slate-500 font-medium font-google-sans">Alert subscribers on mobile & web upon publishing</p>
                            </div>
                          </div>
                          <label className="relative flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={sendPushNotification}
                              onChange={(e) => setSendPushNotification(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-5 h-5 rounded-md border-2 border-slate-300 peer-checked:border-rose-600 peer-checked:bg-rose-600 flex items-center justify-center transition-all shadow-2xs">
                              <Check className={`w-3.5 h-3.5 text-white transition-opacity ${sendPushNotification ? "opacity-100" : "opacity-0"}`} />
                            </div>
                          </label>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2 font-google-sans"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Launch Fan Poll</span>
                        </button>
                      </form>
                    </div>

                    {/* Active Polls List & Live Vote Inspector */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5 font-google-sans">
                        <Vote className="w-4 h-4 text-indigo-600" />
                        <span>Active Fan Polls ({pollsList.length})</span>
                      </h3>

                      {pollsList.length === 0 ? (
                        <div className="text-center py-12 border border-slate-200 rounded-xl bg-white space-y-2 font-google-sans">
                          <HelpCircle className="w-8 h-8 mx-auto text-slate-300" />
                          <p className="text-xs font-semibold text-slate-600">No active polls found.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {pollsList.map((poll) => {
                            return (
                              <div key={poll.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3 flex flex-col justify-between font-google-sans">
                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 font-google-sans">
                                      {poll.badge || "Poll"}
                                    </span>
                                    <span className="text-[10px] font-semibold text-slate-400 font-google-sans">
                                      {poll.totalVotes.toLocaleString()} votes cast
                                    </span>
                                  </div>

                                  <h4 className="text-xs font-bold text-slate-900 mb-3 font-google-sans">{poll.question}</h4>

                                  {/* Options Breakdown */}
                                  <div className="space-y-2">
                                    {poll.options.map((opt) => {
                                      const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                                      return (
                                        <div key={opt.id} className="space-y-1">
                                          <div className="flex justify-between text-[11px] font-semibold text-slate-700 font-google-sans">
                                            <span className="truncate pr-2">{opt.text}</span>
                                            <span className="text-slate-500 font-mono">{pct}% ({opt.votes})</span>
                                          </div>
                                          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                            <div
                                              className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                                              style={{ width: `${pct}%` }}
                                            />
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Card Footer Actions */}
                                <div className="pt-3 border-t border-slate-100 flex items-center justify-between font-google-sans">
                                  <span className="text-[10px] text-slate-400 font-medium">Category: {poll.category}</span>
                                  <div className="flex items-center space-x-2">
                                    <button
                                      onClick={() => handleResetPollVotes(poll.id)}
                                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 transition-all px-2 py-1 rounded-md hover:bg-slate-100"
                                    >
                                      Reset Votes
                                    </button>
                                    <button
                                      onClick={() => handleDeletePoll(poll.id)}
                                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 transition-all px-2 py-1 rounded-md hover:bg-rose-50"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Live Phone Emulator Column */}
                  <div className="xl:col-span-5 flex flex-col items-center">
                    <LiveDeviceEmulator article={pollPreview} themeConfig={themeConfig} titleLabel="Poll Emulator" />
                  </div>
                </div>
              );
            })()}

            {/* TAB: 3. MOVIE REVIEW MANAGEMENT */}
            {activeTab === "reviews" && (() => {
              const reviewPreview: Article = {
                id: "preview-rev-1",
                title: movieTitle.trim() ? `${movieTitle.trim()} Movie Review` : "L2: Empuraan Movie Review Preview",
                subtitle: "Synopsis & Cast Details",
                category: "Movie Reviews",
                categorySlug: "movie-reviews",
                summary: synopsis.trim() || "High-octane commercial action spectacle with stellar performances and grand visuals.",
                author: {
                  name: "Lead Movie Critic",
                  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
                  role: "Senior Critic"
                },
                publisher: "FlickPulse Reviews",
                publishedAt: "Just now",
                readTime: "3 min read",
                imageUrl: reviewImage.trim() || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800",
                videoUrl: reviewVideo.trim() || undefined,
                movieDetails: {
                  rating: 9.0,
                  synopsis: synopsis.trim() || "High-octane commercial action spectacle.",
                  languages: ["Malayalam", "Tamil", "Hindi"],
                  cast: castMembers.filter(c => c.name.trim()).map(c => ({ name: c.name.trim(), character: c.character.trim() || "Lead Role", avatar: c.avatar })),
                  director: director.trim() || "Prithviraj Sukumaran",
                  streamingOn: []
                },
                keyTakeaways: [`Verdict: ${verdict.trim() || "Must Watch"}`, `Director: ${director.trim() || "Prithviraj Sukumaran"}`],
                content: [synopsis.trim() || "High-octane commercial action spectacle."],
                likesCount: 210,
                sharesCount: 64,
                cardType: "movie"
              };

              return (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start font-google-sans">
                  <div className="xl:col-span-7 space-y-6">
                    {/* Create Movie Review Form */}
                    <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                            <Clapperboard className="w-4 h-4 fill-amber-500 text-amber-500" />
                          </div>
                          <h3 className="text-xs font-bold text-slate-900 font-google-sans">Publish Movie Review</h3>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium font-google-sans">Full Movie Review & Cast Details</span>
                      </div>

                      {reviewSuccessMessage && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 font-google-sans">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{reviewSuccessMessage}</span>
                        </div>
                      )}

                      <form onSubmit={handleCreateMovieReview} className="space-y-4">
                        {/* Title, Director, Writer, Verdict */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="block text-xs font-bold text-slate-700 font-google-sans">Movie Title *</label>
                            </div>
                            <input
                              type="text"
                              required
                              maxLength={300}
                              value={movieTitle}
                              onChange={(e) => setMovieTitle(e.target.value.slice(0, 300))}
                              placeholder="e.g. എമ്പുരാൻ (L2: Empuraan)"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Director</label>
                            <input
                              type="text"
                              value={director}
                              onChange={(e) => setDirector(e.target.value)}
                              placeholder="e.g. Prithviraj Sukumaran"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Writer / Screenplay</label>
                            <input
                              type="text"
                              value={writer}
                              onChange={(e) => setWriter(e.target.value)}
                              placeholder="e.g. Murali Gopy"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Verdict Badge</label>
                            <input
                              type="text"
                              value={verdict}
                              onChange={(e) => setVerdict(e.target.value)}
                              placeholder="e.g. Blockbuster, Must Watch"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                            />
                          </div>
                        </div>

                        {/* Movie Synopsis */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-slate-700 font-google-sans">Movie Synopsis *</label>
                          </div>
                          <AutoResizingTextarea
                            required
                            rows={4}
                            value={synopsis}
                            onChange={(e) => setSynopsis(e.target.value)}
                            placeholder="Enter full movie synopsis, plot overview, and cinematic highlights..."
                            className="w-full px-3.5 py-3 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans min-h-[100px]"
                          />
                        </div>

                        {/* Media Uploads: Poster Image & Trailer Video */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Movie Poster Image */}
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                            <label className="block text-xs font-bold text-slate-700 font-google-sans">Movie Poster Image</label>
                            
                            {/* URL Link Input */}
                            <input
                              type="url"
                              value={reviewImage}
                              onChange={(e) => setReviewImage(e.target.value)}
                              placeholder="Paste poster image URL (https://...)"
                              className="w-full px-3 py-1.5 rounded-lg text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                            />

                            {/* Preview or Upload Box */}
                            {reviewImage ? (
                              <div className="relative rounded-lg overflow-hidden h-24 bg-black border border-slate-200">
                                <img src={reviewImage} alt="Movie Cover" className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => setReviewImage("")}
                                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-600 text-white shadow hover:bg-rose-700 cursor-pointer"
                                  title="Remove poster"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <label className="flex flex-col items-center justify-center h-20 border-2 border-dashed border-slate-300 rounded-lg bg-white cursor-pointer hover:border-amber-500 transition-colors">
                                <Upload className="w-4 h-4 text-slate-400 mb-1" />
                                <span className="text-[11px] font-semibold text-slate-600">Or Upload Poster Image File</span>
                                <span className="text-[9px] text-slate-400">JPG, PNG, WEBP</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onload = () => setReviewImage(reader.result as string);
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                              </label>
                            )}
                          </div>

                          {/* Trailer / Video */}
                          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                            <label className="block text-xs font-bold text-slate-700 font-google-sans">Trailer / Video</label>
                            
                            {/* URL Link Input */}
                            <input
                              type="url"
                              value={reviewVideo}
                              onChange={(e) => setReviewVideo(e.target.value)}
                              placeholder="Paste trailer video URL (https://...)"
                              className="w-full px-3 py-1.5 rounded-lg text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                            />

                            {/* Preview or Upload Box */}
                            {reviewVideo ? (
                              <div className="relative rounded-lg overflow-hidden h-24 bg-black border border-slate-200">
                                <video src={reviewVideo} className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => setReviewVideo("")}
                                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-600 text-white shadow hover:bg-rose-700 cursor-pointer z-10"
                                  title="Remove video"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <label className="flex flex-col items-center justify-center h-20 border-2 border-dashed border-slate-300 rounded-lg bg-white cursor-pointer hover:border-amber-500 transition-colors">
                                <Video className="w-4 h-4 text-slate-400 mb-1" />
                                <span className="text-[11px] font-semibold text-slate-600">Or Upload Trailer Video File</span>
                                <span className="text-[9px] text-slate-400">MP4, WEBM</span>
                                <input
                                  type="file"
                                  accept="video/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onload = () => setReviewVideo(reader.result as string);
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                              </label>
                            )}
                          </div>
                        </div>

                        {/* Starring Cast Photo Manager */}
                        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <label className="block text-xs font-bold text-slate-700 font-google-sans">Starring Cast ({castMembers.length} Cast Members)</label>
                              <p className="text-[10px] text-slate-500">Add photos, actor names, and roles (at least 10 supported)</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setCastMembers((prev) => [
                                  ...prev,
                                  { id: "cm-" + Date.now() + Math.random(), name: "", character: "", avatar: "" }
                                ]);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px] flex items-center space-x-1 hover:bg-amber-600 shadow-2xs"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Cast</span>
                            </button>
                          </div>

                          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                            {castMembers.map((cm, idx) => (
                              <div key={cm.id} className="p-2 rounded-xl border border-slate-200 bg-white flex items-center space-x-2">
                                {/* Cast Photo Upload */}
                                <div className="relative shrink-0">
                                  {cm.avatar ? (
                                    <div className="relative w-9 h-9 rounded-full overflow-hidden border border-slate-300">
                                      <img src={cm.avatar} alt="Cast" className="w-full h-full object-cover" />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setCastMembers((prev) =>
                                            prev.map((item) => (item.id === cm.id ? { ...item, avatar: "" } : item))
                                          );
                                        }}
                                        className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ) : (
                                    <label className="w-9 h-9 rounded-full bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:border-amber-500 text-slate-400 hover:text-amber-600 transition-colors" title="Upload actor photo">
                                      <UserPlus className="w-4 h-4" />
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file) {
                                            const reader = new FileReader();
                                            reader.onload = () => {
                                              const res = reader.result as string;
                                              setCastMembers((prev) =>
                                                prev.map((item) => (item.id === cm.id ? { ...item, avatar: res } : item))
                                              );
                                            };
                                            reader.readAsDataURL(file);
                                          }
                                        }}
                                      />
                                    </label>
                                  )}
                                </div>

                                {/* Actor Name */}
                                <input
                                  type="text"
                                  value={cm.name}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setCastMembers((prev) =>
                                      prev.map((item) => (item.id === cm.id ? { ...item, name: val } : item))
                                    );
                                  }}
                                  placeholder={`Cast #${idx + 1} Actor Name`}
                                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                                />

                                {/* Role / Character */}
                                <input
                                  type="text"
                                  value={cm.character}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setCastMembers((prev) =>
                                      prev.map((item) => (item.id === cm.id ? { ...item, character: val } : item))
                                    );
                                  }}
                                  placeholder="Role/Character"
                                  className="w-24 sm:w-28 px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                                />

                                {/* Delete Cast Item */}
                                {castMembers.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCastMembers((prev) => prev.filter((item) => item.id !== cm.id));
                                    }}
                                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                                    title="Remove Cast Member"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Push Notification Tick Toggle */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 shrink-0">
                              <Bell className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 font-google-sans">Send Instant Push Notification</p>
                              <p className="text-[10px] text-slate-500 font-medium font-google-sans">Alert subscribers on mobile & web upon publishing</p>
                            </div>
                          </div>
                          <label className="relative flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={sendPushNotification}
                              onChange={(e) => setSendPushNotification(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-5 h-5 rounded-md border-2 border-slate-300 peer-checked:border-rose-600 peer-checked:bg-rose-600 flex items-center justify-center transition-all shadow-2xs">
                              <Check className={`w-3.5 h-3.5 text-white transition-opacity ${sendPushNotification ? "opacity-100" : "opacity-0"}`} />
                            </div>
                          </label>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2 font-google-sans cursor-pointer"
                        >
                          <Clapperboard className="w-4 h-4 fill-slate-950" />
                          <span>Publish Movie Review</span>
                        </button>
                      </form>
                    </div>

                    {/* Published Reviews List */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5 font-google-sans">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span>Active Movie Reviews ({movieReviewPosts.length})</span>
                      </h3>

                      {movieReviewPosts.length === 0 ? (
                        <div className="text-center py-10 border border-slate-200 rounded-xl bg-white space-y-1 font-google-sans">
                          <p className="text-xs font-semibold text-slate-500">No custom movie reviews published yet.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {movieReviewPosts.map((rev) => (
                            <div key={rev.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-2 font-google-sans">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/80">
                                  ★ {rev.movieRating || 4.5} / 5
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium">{rev.verdict || "Reviewed"}</span>
                              </div>

                              <h4 className="text-xs font-bold text-slate-900">{rev.movieTitle || rev.title}</h4>
                              <p className="text-[11px] text-slate-500 line-clamp-2">{rev.excerpt}</p>

                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-google-sans">
                                <span className="text-[10px] text-slate-400">Dir: {rev.director || "Editorial"}</span>
                                <button
                                  onClick={() => handleDeleteArticle(rev.id)}
                                  className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-md hover:bg-rose-50"
                                >
                                  Delete Review
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Live Phone Emulator Column */}
                  <div className="xl:col-span-5 flex flex-col items-center">
                    <LiveDeviceEmulator article={reviewPreview} themeConfig={themeConfig} titleLabel="Review Emulator" />
                  </div>
                </div>
              );
            })()}

            {/* TAB: 4. REELS & SHORT VIDEOS MANAGEMENT */}
            {activeTab === "reels" && (() => {
              const reelPreview: Article = {
                id: "preview-reel-1",
                title: reelTitle.trim() || "Uncut Teaser Reaction & Behind The Scenes",
                subtitle: "Short Video Clip",
                category: "Movies & TV Shows",
                categorySlug: "reels",
                summary: reelTitle.trim() || "Vertical video clip preview",
                author: {
                  name: reelChannel.trim() || "FlickPulse Reels",
                  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
                  role: "Video Creator"
                },
                publisher: reelChannel.trim() || "FlickPulse Reels",
                publishedAt: "Just now",
                readTime: "15s clip",
                imageUrl: reelPosterUrl.trim() || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800",
                videoUrl: reelVideoUrl.trim() || "https://assets.mixkit.co/videos/preview/mixkit-recording-a-movie-scene-41528-large.mp4",
                keyTakeaways: [`Track: ${reelSoundTrack.trim() || "Original Track"}`],
                content: ["Vertical video clip preview."],
                likesCount: 540,
                sharesCount: 180,
                cardType: "video"
              };

              return (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start font-google-sans">
                  <div className="xl:col-span-7 space-y-6">
                    {/* Create Video Reel Form */}
                    <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                            <Film className="w-4 h-4" />
                          </div>
                          <h3 className="text-xs font-bold text-slate-900 font-google-sans">Publish Video Reel</h3>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium font-google-sans">Broadcasts vertical video clips</span>
                      </div>

                      {reelSuccessMessage && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 font-google-sans">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{reelSuccessMessage}</span>
                        </div>
                      )}

                      <form onSubmit={handleCreateReel} className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-slate-700 font-google-sans">Reel Title / Caption *</label>
                            <span className={`text-[10px] font-bold ${reelTitle.length >= 270 ? "text-rose-600 font-extrabold" : "text-slate-400"} font-google-sans transition-colors`}>
                              {reelTitle.length} / 300 chars limit {reelTitle.length >= 300 ? "(Max limit reached)" : ""}
                            </span>
                          </div>
                          <input
                            type="text"
                            required
                            maxLength={300}
                            value={reelTitle}
                            onChange={(e) => setReelTitle(e.target.value.slice(0, 300))}
                            placeholder="e.g. എമ്പുരാൻ ലൊക്കേഷൻ രംഗങ്ങളും ടീസർ പ്രതികരണങ്ങളും..."
                            className={`w-full px-3.5 py-2.5 rounded-xl text-xs border bg-white text-slate-900 outline-none transition-all font-google-sans ${
                              reelTitle.length >= 300
                                ? "border-rose-500 bg-rose-50/30 ring-1 ring-rose-500"
                                : reelTitle.length >= 270
                                ? "border-rose-400 focus:border-rose-500"
                                : "border-slate-200 focus:border-rose-500"
                            }`}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Video Stream URL (mp4/webm/hls) *</label>
                            <input
                              type="url"
                              required
                              value={reelVideoUrl}
                              onChange={(e) => setReelVideoUrl(e.target.value)}
                              placeholder="https://assets.mixkit.co/videos/..."
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Poster Thumbnail URL</label>
                            <input
                              type="url"
                              value={reelPosterUrl}
                              onChange={(e) => setReelPosterUrl(e.target.value)}
                              placeholder="https://images.unsplash.com/photo-..."
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Channel / Publisher Name</label>
                            <input
                              type="text"
                              value={reelChannel}
                              onChange={(e) => setReelChannel(e.target.value)}
                              placeholder="e.g. FlickPulse Reels"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1 font-google-sans">Audio Track Name</label>
                            <input
                              type="text"
                              value={reelSoundTrack}
                              onChange={(e) => setReelSoundTrack(e.target.value)}
                              placeholder="e.g. Original Score - Theme Track"
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-rose-500 font-google-sans"
                            />
                          </div>
                        </div>

                        {/* Push Notification Tick Toggle */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 shrink-0">
                              <Bell className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 font-google-sans">Send Instant Push Notification</p>
                              <p className="text-[10px] text-slate-500 font-medium font-google-sans">Alert subscribers on mobile & web upon publishing</p>
                            </div>
                          </div>
                          <label className="relative flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={sendPushNotification}
                              onChange={(e) => setSendPushNotification(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-5 h-5 rounded-md border-2 border-slate-300 peer-checked:border-rose-600 peer-checked:bg-rose-600 flex items-center justify-center transition-all shadow-2xs">
                              <Check className={`w-3.5 h-3.5 text-white transition-opacity ${sendPushNotification ? "opacity-100" : "opacity-0"}`} />
                            </div>
                          </label>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2 font-google-sans"
                        >
                          <Video className="w-4 h-4" />
                          <span>Publish Video Reel</span>
                        </button>
                      </form>
                    </div>

                    {/* Published Reels List */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5 font-google-sans">
                        <Film className="w-4 h-4 text-rose-600" />
                        <span>Active Video Reels ({reelPosts.length})</span>
                      </h3>

                      {reelPosts.length === 0 ? (
                        <div className="text-center py-10 border border-slate-200 rounded-xl bg-white space-y-1 font-google-sans">
                          <p className="text-xs font-semibold text-slate-500">No custom video reels published yet.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {reelPosts.map((reel) => (
                            <div key={reel.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs flex items-center space-x-3 font-google-sans">
                              <div className="w-16 h-20 rounded-lg bg-slate-900 overflow-hidden relative flex-shrink-0 border border-slate-200">
                                <img src={reel.imageUrl} alt={reel.title} className="w-full h-full object-cover opacity-80" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <Play className="w-6 h-6 text-white fill-white drop-shadow-md" />
                                </div>
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-100 inline-block">
                                  Reel
                                </span>
                                <h4 className="text-xs font-bold text-slate-900 truncate">{reel.title}</h4>
                                <p className="text-[11px] text-slate-500 truncate">{reel.authorName} • 🎵 {reel.soundTrack || "Original"}</p>

                                <div className="pt-1 flex items-center justify-between">
                                  <span className="text-[10px] text-slate-400">{(reel.views || 100).toLocaleString()} views</span>
                                  <button
                                    onClick={() => handleDeleteArticle(reel.id)}
                                    className="text-[11px] font-semibold text-rose-600 hover:text-rose-700"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Live Phone Emulator Column */}
                  <div className="xl:col-span-5 flex flex-col items-center">
                    <LiveDeviceEmulator article={reelPreview} themeConfig={themeConfig} titleLabel="Reel Emulator" />
                  </div>
                </div>
              );
            })()}

            {/* TAB: MONETIZATION & FULL IMAGE POSTING SECTION */}
            {activeTab === "monetization" && (() => {
              const allPreviewImgs = Array.from(new Set([adImageUrl, ...adGalleryUrls].filter(Boolean)));
              const monetizationPreview: Article = {
                id: "preview-ad-1",
                title: adTitle.trim() || "Exclusive IMAX Cinema Offer & Ticket Pass",
                subtitle: "Full Image Sponsored Post",
                category: adCategory || "Promoted",
                excerpt: adExcerpt.trim() || "Exclusive premiere offer for FlickPulse readers. Tap to view tickets and passes!",
                summary: adExcerpt.trim() || "Exclusive premiere offer for FlickPulse readers. Tap to view tickets and passes!",
                authorName: adSponsorName.trim() || "PVR Cinemas / Movie Deals",
                author: {
                  name: adSponsorName.trim() || "PVR Cinemas / Movie Deals",
                  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
                  role: "Sponsor"
                },
                publisher: adSponsorName.trim() || "PVR Cinemas / Movie Deals",
                publishedAt: "Just now",
                readTime: "Promoted",
                keyTakeaways: ["Sponsored Offer"],
                likesCount: 120,
                sharesCount: 45,
                imageUrl: allPreviewImgs[0] || "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=1600",
                galleryImages: allPreviewImgs.length > 1 ? allPreviewImgs : undefined,
                redirectUrl: adRedirectUrl.trim() || "https://example.com/exclusive-cinema-offer",
                ctaText: adCtaText.trim() || "Get 30% Off Tickets",
                sponsorName: adSponsorName.trim() || "PVR Cinemas",
                isSponsored: true,
                cardType: "monetization",
                content: [adExcerpt.trim()]
              };

              const monetizedPosts = customArticles.filter(
                (a) => a.cardType === "monetization" || a.cardType === "full_image" || a.isSponsored || !!a.redirectUrl
              );

              return (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start font-google-sans">
                  <div className="xl:col-span-7 space-y-6">
                    {/* Create Full Image Monetization Form */}
                    <div className="p-6 rounded-2xl border border-amber-200/80 bg-gradient-to-b from-amber-50/40 via-white to-white shadow-xs space-y-5">
                      <div className="flex items-center justify-between border-b border-amber-100 pb-3.5">
                        <div className="flex items-center space-x-2.5">
                          <div className="p-2 rounded-xl bg-amber-500 text-black shadow-xs">
                            <DollarSign className="w-5 h-5 stroke-[2.5]" />
                          </div>
                          <div>
                            <h3 className="text-sm font-extrabold text-slate-900 font-google-sans">
                              Full Image & Monetization Post
                            </h3>
                            <p className="text-[11px] text-slate-500 font-medium font-google-sans">
                              Push high-impact full bleed single images or multi-photo full image galleries with redirect links
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px] uppercase tracking-wider border border-amber-200">
                          Monetize Feed
                        </span>
                      </div>

                      {adSuccessMessage && (
                        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 font-google-sans animate-fade-in">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{adSuccessMessage}</span>
                        </div>
                      )}

                      <form onSubmit={handlePublishMonetizedPost} className="space-y-4">
                        {/* Image Uploader & URL Option */}
                        <div className="space-y-2">
                          <label className="block text-xs font-bold text-slate-800 font-google-sans flex items-center justify-between">
                            <span>Main Full-Image Upload / Asset URL *</span>
                            <span className="text-[10px] text-slate-500 font-normal">First photo of post</span>
                          </label>

                          {/* File Drag and Drop Zone */}
                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                              setAdIsDragging(true);
                            }}
                            onDragLeave={() => setAdIsDragging(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setAdIsDragging(false);
                              if (e.dataTransfer.files) {
                                if (e.dataTransfer.files.length > 1) {
                                  handleAdBulkFiles(e.dataTransfer.files);
                                } else if (e.dataTransfer.files[0]) {
                                  handleAdImageFile(e.dataTransfer.files[0]);
                                }
                              }
                            }}
                            className={`p-4 rounded-xl border-2 border-dashed text-center transition-all cursor-pointer ${
                              adIsDragging
                                ? "border-amber-500 bg-amber-100/50"
                                : "border-slate-300 hover:border-amber-400 bg-slate-50/50"
                            }`}
                            onClick={() => adFileInputRef.current?.click()}
                          >
                            <input
                              type="file"
                              ref={adFileInputRef}
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  handleAdImageFile(e.target.files[0]);
                                }
                              }}
                            />
                            <Upload className="w-6 h-6 mx-auto text-amber-600 mb-1" />
                            <p className="text-xs font-bold text-slate-700 font-google-sans">
                              Click or Drag & Drop main cover image here
                            </p>
                            <p className="text-[10px] text-slate-400 font-medium font-google-sans">
                              Supports JPG, PNG, WEBP, GIF (High Resolution)
                            </p>
                          </div>

                          {/* Direct Image URL input */}
                          <input
                            type="url"
                            value={adImageUrl}
                            onChange={(e) => setAdImageUrl(e.target.value)}
                            placeholder="Or paste main image web link (https://...)"
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 bg-white text-slate-900 outline-none focus:border-amber-500 font-google-sans"
                          />
                        </div>

                        {/* Additional Full Image Gallery Photos */}
                        <div className="p-3.5 rounded-2xl bg-amber-50/40 border border-amber-200/70 space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-bold text-slate-900 font-google-sans flex items-center space-x-1.5">
                              <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                              <span>Full Image Gallery Photos ({adGalleryUrls.length} Additional Photos)</span>
                            </label>

                            {adGalleryUrls.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setAdGalleryUrls([])}
                                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 font-google-sans flex items-center space-x-1"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Clear Gallery</span>
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 font-google-sans">
                            Upload multiple photos to create a swipeable Full Image Gallery card in Monetization & Ads.
                          </p>

                          <div className="flex items-center space-x-2">
                            <input
                              type="file"
                              ref={adBulkFileInputRef}
                              multiple
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files && e.target.files.length > 0) {
                                  handleAdBulkFiles(e.target.files);
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => adBulkFileInputRef.current?.click()}
                              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs flex items-center space-x-1.5 shadow-xs transition-all cursor-pointer font-google-sans shrink-0"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>Bulk Upload Gallery Photos</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const url = prompt("Enter additional photo URL for Full Image Gallery:");
                                if (url && url.trim()) {
                                  setAdGalleryUrls((prev) => [...prev, url.trim()]);
                                }
                              }}
                              className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-amber-400 text-slate-800 font-bold text-xs flex items-center space-x-1 font-google-sans"
                            >
                              <span>+ Add URL</span>
                            </button>
                          </div>

                          {adGalleryUrls.length > 0 && (
                            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
                              {adGalleryUrls.map((url, idx) => (
                                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-amber-300 group">
                                  <img src={url} alt={`Gallery slide ${idx + 1}`} className="w-full h-full object-cover" />
                                  <button
                                    type="button"
                                    onClick={() => setAdGalleryUrls((prev) => prev.filter((_, i) => i !== idx))}
                                    className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-rose-600 transition-all opacity-0 group-hover:opacity-100"
                                    title="Remove photo"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Redirect Link Option */}
                        <div>
                          <label className="block text-xs font-bold text-slate-800 mb-1 font-google-sans flex items-center justify-between">
                            <span className="flex items-center space-x-1">
                              <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
                              <span>Redirect Target Link URL (Optional)</span>
                            </span>
                            <span className="text-[10px] text-amber-700 font-medium">Opens in new tab on tap</span>
                          </label>
                          <input
                            type="url"
                            value={adRedirectUrl}
                            onChange={(e) => setAdRedirectUrl(e.target.value)}
                            placeholder="https://example.com/target-landing-page"
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-amber-300 bg-amber-50/20 text-slate-900 outline-none focus:border-amber-500 focus:bg-white font-mono"
                          />
                        </div>

                        {/* Push Notification Tick Toggle */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 shrink-0">
                              <Bell className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 font-google-sans">Send Instant Push Notification</p>
                              <p className="text-[10px] text-slate-500 font-medium font-google-sans">Alert subscribers on mobile & web upon publishing</p>
                            </div>
                          </div>
                          <label className="relative flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={sendPushNotification}
                              onChange={(e) => setSendPushNotification(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-5 h-5 rounded-md border-2 border-slate-300 peer-checked:border-rose-600 peer-checked:bg-rose-600 flex items-center justify-center transition-all shadow-2xs">
                              <Check className={`w-3.5 h-3.5 text-white transition-opacity ${sendPushNotification ? "opacity-100" : "opacity-0"}`} />
                            </div>
                          </label>
                        </div>

                        {/* Submit Button */}
                        <button
                          type="submit"
                          className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg active:scale-98 transition-all flex items-center justify-center space-x-2 font-google-sans border border-amber-300 cursor-pointer"
                        >
                          <DollarSign className="w-4 h-4 stroke-[3]" />
                          <span>Push Full Image Post to Feed</span>
                        </button>
                      </form>
                    </div>

                    {/* Active Monetized Posts List */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5 font-google-sans">
                        <DollarSign className="w-4 h-4 text-amber-600" />
                        <span>Active Sponsored & Monetized Posts ({monetizedPosts.length})</span>
                      </h3>

                      {monetizedPosts.length === 0 ? (
                        <div className="text-center py-10 border border-slate-200 rounded-xl bg-white space-y-1 font-google-sans">
                          <p className="text-xs font-semibold text-slate-500">No monetized image posts published yet.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {monetizedPosts.map((post) => (
                            <div key={post.id} className="p-4 rounded-xl border border-amber-200/70 bg-gradient-to-b from-amber-50/30 to-white shadow-2xs space-y-2 font-google-sans">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
                                  {post.sponsorName || "Sponsored"}
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium">Full Image Post</span>
                              </div>

                              <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{post.title}</h4>
                              <p className="text-[11px] text-slate-500 line-clamp-2">{post.excerpt || post.summary}</p>

                              {post.redirectUrl && (
                                <a
                                  href={post.redirectUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] font-bold text-amber-700 hover:underline flex items-center space-x-1"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span className="truncate">{post.redirectUrl}</span>
                                </a>
                              )}

                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                                <span className="text-[10px] text-slate-400">{(post.views || 10).toLocaleString()} impressions</span>
                                <button
                                  onClick={() => handleDeleteArticle(post.id)}
                                  className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-md hover:bg-rose-50"
                                >
                                  Delete Post
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Live Phone Emulator Column */}
                  <div className="xl:col-span-5 flex flex-col items-center">
                    <LiveDeviceEmulator article={monetizationPreview} themeConfig={themeConfig} titleLabel="Monetized Post Emulator" />
                  </div>
                </div>
              );
            })()}

            {/* TAB: MANAGE ALL CONTENT */}
            {activeTab === "manage" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white flex items-center space-x-2 shadow-2xs">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search articles by title or category..."
                      className="w-full bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400"
                    />
                  </div>

                  <button
                    onClick={handleClearAllCustom}
                    className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-all flex-shrink-0"
                  >
                    Clear All Custom
                  </button>
                </div>

                {filteredCustom.length === 0 ? (
                  <div className="text-center py-16 border border-slate-200 rounded-xl bg-white space-y-2">
                    <FileText className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs font-semibold text-slate-600">No published content found.</p>
                    <button
                      onClick={() => setActiveTab("create")}
                      className="text-xs font-bold text-rose-600 hover:underline inline-block mt-1"
                    >
                      Publish your first item
                    </button>
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-xl bg-white overflow-hidden divide-y divide-slate-100 shadow-2xs">
                    {(() => {
                      const pinnedPositionsSet = new Set(
                        allActiveArticles
                          .map((a) => a.pinPosition)
                          .filter((pos): pos is number => typeof pos === "number" && pos >= 1 && pos <= 20)
                      );

                      return filteredCustom.map((item) => {
                        const isPinned = Boolean(item.pinPosition && item.pinPosition >= 1 && item.pinPosition <= 20);
                        const isBeingDragged = draggedArticleId === item.id;
                        const isDragTarget = dragOverArticleId === item.id;

                        return (
                          <div
                            key={item.id}
                            draggable={!isPinned}
                            onDragStart={(e) => handleDragStartItem(e, item)}
                            onDragOver={(e) => handleDragOverItem(e, item)}
                            onDrop={(e) => handleDropOnItem(e, item)}
                            className={`p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-all ${
                              isPinned
                                ? "bg-amber-50/60 hover:bg-amber-50"
                                : isDragTarget
                                ? "bg-rose-50 border-y-2 border-rose-500"
                                : isBeingDragged
                                ? "opacity-40 bg-slate-100"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center space-x-3 min-w-0 pr-2 flex-1">
                              {/* Drag Handle or Pin Lock Indicator */}
                              {isPinned ? (
                                <div
                                  className="p-1.5 rounded-lg bg-amber-100 text-amber-700 cursor-not-allowed flex-shrink-0"
                                  title="Pinned item - Dragging disabled"
                                >
                                  <Lock className="w-4 h-4" />
                                </div>
                              ) : (
                                <div
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-grab active:cursor-grabbing flex-shrink-0"
                                  title="Drag to reorder unpinned item"
                                >
                                  <GripVertical className="w-4 h-4" />
                                </div>
                              )}

                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-slate-200 shadow-2xs"
                              />

                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center space-x-2">
                                  <p className="text-xs font-extrabold text-slate-900 truncate">{item.title}</p>
                                  {isPinned && (
                                    <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-black text-[10px] uppercase flex items-center gap-1 shadow-2xs flex-shrink-0">
                                      <Pin className="w-2.5 h-2.5 fill-slate-950" />
                                      <span>Pos {item.pinPosition} Pinned</span>
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500">
                                  <span className="font-semibold text-rose-600">{item.category}</span> • {item.authorName || item.publisher} • {item.date}
                                </p>
                              </div>
                            </div>

                            {/* Control Options: Pin Dropdown, Open, Delete */}
                            <div className="flex items-center space-x-2 flex-shrink-0">
                              {/* Pin Position Selection Dropdown */}
                              <div className="flex items-center space-x-1.5 bg-slate-100 px-2 py-1 rounded-xl border border-slate-200">
                                <Pin className={`w-3.5 h-3.5 ${isPinned ? "text-amber-600 fill-amber-500" : "text-slate-400"}`} />
                                <select
                                  value={item.pinPosition || 0}
                                  onChange={(e) => handlePinPositionChange(item.id, Number(e.target.value))}
                                  className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
                                >
                                  <option value={0}>Unpinned</option>
                                  {Array.from({ length: 20 }, (_, i) => i + 1).map((pos) => {
                                    const isOccupiedByOther = pinnedPositionsSet.has(pos) && item.pinPosition !== pos;
                                    return (
                                      <option key={pos} value={pos} disabled={isOccupiedByOther}>
                                        Pin Position {pos}{isOccupiedByOther ? " (Occupied)" : ""}
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>

                              {/* Open / Edit Button */}
                              <button
                                onClick={() => handleOpenEditArticle(item)}
                                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all flex items-center space-x-1.5 shadow-2xs cursor-pointer"
                                title="Open & edit article"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-[#b4e61d]" />
                                <span>Open</span>
                              </button>

                              {/* Delete Button */}
                              <button
                                onClick={() => handleDeleteArticle(item.id)}
                                className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                                title="Delete article"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      {/* High-Res Gallery Size Stock Photography Picker Modal */}
      {showStockGalleryPicker && (
        <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-google-sans">Select High-Res Gallery Photo</h3>
                  <p className="text-xs text-slate-500 font-google-sans">Curated 16:9 & 4K resolution stills for gallery cards</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowStockGalleryPicker(false);
                  setTargetStockSlotIndex(null);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 bg-slate-100/50">
              {STOCK_GALLERY_IMAGES.map((item, index) => (
                <div
                  key={index}
                  onClick={() => handleSelectStockImage(item.url, item.title)}
                  className="group relative rounded-xl overflow-hidden border border-slate-200 bg-white hover:border-indigo-500 hover:ring-2 hover:ring-indigo-300 cursor-pointer transition-all shadow-2xs"
                >
                  <div className="aspect-video w-full overflow-hidden bg-black/10">
                    <img
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                    />
                  </div>
                  <div className="p-2">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 font-google-sans">
                      {item.category}
                    </span>
                    <p className="text-xs font-bold text-slate-800 mt-1 truncate font-google-sans">{item.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Article Reader Preview Modal */}
      {openPreviewArticle && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-zinc-950 rounded-3xl overflow-hidden shadow-2xl border border-zinc-800 max-h-[92vh] flex flex-col">
            <div className="p-3.5 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center space-x-2 min-w-0 pr-2">
                <span className="px-2.5 py-1 rounded-full bg-[#b4e61d] text-zinc-950 text-[10px] font-black uppercase tracking-wider flex-shrink-0">
                  {openPreviewArticle.category || "Article Preview"}
                </span>
                <span className="text-xs font-bold text-zinc-200 truncate">
                  {openPreviewArticle.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpenPreviewArticle(null)}
                className="p-1.5 rounded-full bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-all flex-shrink-0"
                title="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-1 sm:p-2 bg-zinc-950">
              <ArticleReaderView
                article={openPreviewArticle}
                onClose={() => setOpenPreviewArticle(null)}
                onToggleBookmark={() => {}}
                onOpenShare={() => {}}
                onSelectText={() => {}}
                highlights={[]}
                themeConfig={themeConfig}
              />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
