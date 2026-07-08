import React, { useEffect, useState, useRef } from "react";
import { 
  Play, Tv, Search, Star, Download, Sparkles, Plus, Check, Trash2, 
  RefreshCw, List, Shield, HelpCircle, Laptop, Smartphone, AlertCircle, Eye, LogOut
} from "lucide-react";
import { Channel, Playlist } from "./types";
import { parseM3U } from "./utils/m3uParser";
import VideoPlayer from "./components/VideoPlayer";
import ChannelCard from "./components/ChannelCard";
import AboutApkModal from "./components/AboutApkModal";

const PRESET_PLAYLISTS = [
  {
    name: "🇧🇩 বাংলাদেশ ফ্রি টিভি (Bangladesh)",
    url: "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/bd.m3u",
    description: "আইপিটিভি-অর্গ হতে সংগৃহীত সম্পূর্ণ ফ্রি বাংলাদেশী চ্যানেলসমূহ"
  },
  {
    name: "🌍 বিশ্বের স্পোর্টস চ্যানেলসমূহ (Global Sports)",
    url: "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/us_sports.m3u",
    description: "ফ্রি এবং ওপেন-সোর্স গ্লোবাল স্পোর্টস লাইভ স্ট্রিমসমূহ"
  },
  {
    name: "🎬 গ্লোবাল মুভি ও বিনোদন (Global Movies/Ent)",
    url: "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/us_movies.m3u",
    description: "বিশ্বের সেরা বিনোদন ও মুভি ক্যাটাগরির লাইভ চ্যানেল"
  },
  {
    name: "📰 আন্তর্জাতিক সংবাদ চ্যানেল (World News)",
    url: "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/news.m3u",
    description: "সারাবিশ্বের শীর্ষস্থানীয় ফ্রি ইংরেজি ও আন্তর্জাতিক সংবাদ মাধ্যম"
  }
];

export default function App() {
  // Application State
  const [channels, setChannels] = useState<Channel[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Custom Playlist URL State
  const [playlistUrl, setPlaylistUrl] = useState("");
  const [currentPlaylistName, setCurrentPlaylistName] = useState("প্রিসেট বাংলাদেশী টিভি");
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Layout View Modes
  const [isTvMode, setIsTvMode] = useState(false); // Mobile vs TV layout

  // Active channel playing
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);

  // Modals
  const [isApkModalOpen, setIsApkModalOpen] = useState(false);

  // Keyboard TV-Focus State
  const [focusedSection, setFocusedSection] = useState<"categories" | "channels">("channels");
  const [focusedCategoryIndex, setFocusedCategoryIndex] = useState(0);
  const [focusedChannelIndex, setFocusedChannelIndex] = useState(0);

  // Load favorites from local storage on mount
  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem("exoplayer_iptv_favorites");
      if (savedFavs) {
        setFavorites(JSON.parse(savedFavs));
      }
    } catch (e) {
      console.error("Failed to load favorites", e);
    }
  }, []);

  // Default initial load: load Bangladesh IPTV
  useEffect(() => {
    loadPlaylistFromUrl(PRESET_PLAYLISTS[0].url, PRESET_PLAYLISTS[0].name);
  }, []);

  // Sync favorites with localStorage
  const saveFavorites = (newFavs: string[]) => {
    setFavorites(newFavs);
    try {
      localStorage.setItem("exoplayer_iptv_favorites", JSON.stringify(newFavs));
    } catch (e) {
      console.error("Failed to save favorites", e);
    }
  };

  // Toggle Favorite
  const toggleFavorite = (channelId: string) => {
    if (favorites.includes(channelId)) {
      saveFavorites(favorites.filter(id => id !== channelId));
    } else {
      saveFavorites([...favorites, channelId]);
    }
  };

  // Parse and set playlist
  const loadPlaylistFromUrl = async (url: string, name: string) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      // Use proxy backend to bypass CORS block
      const proxyUrl = `/api/proxy-playlist?url=${encodeURIComponent(url)}`;
      const response = await fetch(proxyUrl);
      if (!response.ok) {
        throw new Error("প্লেলিস্ট ফাইলটি ডাউনলোড করা যায়নি। লিংকটি সঠিক কিনা তা নিশ্চিত করুন।");
      }
      const data = await response.text();
      const parsedChannels = parseM3U(data);
      
      if (parsedChannels.length === 0) {
        throw new Error("M3U ফাইলে কোনো ভ্যালিড চ্যানেল পাওয়া যায়নি।");
      }

      setChannels(parsedChannels);
      setCurrentPlaylistName(name);
      
      // Calculate unique categories
      const cats = Array.from(new Set(parsedChannels.map(ch => ch.category)));
      setCategories(["All", "Favorites", ...cats.sort()]);
      setSelectedCategory("All");
      setFocusedChannelIndex(0);
      setFocusedCategoryIndex(0);
    } catch (err: any) {
      console.error("Error loading playlist", err);
      setLoadError(err.message || "প্লেলিস্ট লোড করতে ত্রুটি হয়েছে। অনুগ্রহ করে নেটওয়ার্ক সংযোগ যাচাই করুন।");
    } finally {
      setIsLoading(false);
    }
  };

  // Load custom playlist
  const handleCustomPlaylistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistUrl.trim()) return;
    loadPlaylistFromUrl(playlistUrl.trim(), "কাস্টম গিটহাব প্লেলিস্ট");
  };

  // Filter channels based on Category + Search
  const filteredChannels = channels.filter(channel => {
    const matchesSearch = channel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          channel.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedCategory === "All") {
      return matchesSearch;
    } else if (selectedCategory === "Favorites") {
      return favorites.includes(channel.id) && matchesSearch;
    } else {
      return channel.category === selectedCategory && matchesSearch;
    }
  });

  // Next / Previous Channel Switching for Player
  const playNextChannel = () => {
    if (!activeChannel || filteredChannels.length === 0) return;
    const currentIndex = filteredChannels.findIndex(ch => ch.id === activeChannel.id);
    if (currentIndex !== -1) {
      const nextIndex = (currentIndex + 1) % filteredChannels.length;
      setActiveChannel(filteredChannels[nextIndex]);
    }
  };

  const playPrevChannel = () => {
    if (!activeChannel || filteredChannels.length === 0) return;
    const currentIndex = filteredChannels.findIndex(ch => ch.id === activeChannel.id);
    if (currentIndex !== -1) {
      const prevIndex = (currentIndex - 1 + filteredChannels.length) % filteredChannels.length;
      setActiveChannel(filteredChannels[prevIndex]);
    }
  };

  // TV Key Listener for Remote Control Keyboard Simulation
  useEffect(() => {
    if (!isTvMode || activeChannel) return; // Disable if not TV Mode or video is active (video has its own controls)

    const handleTvKeys = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          if (focusedSection === "categories") {
            setFocusedCategoryIndex(prev => Math.max(0, prev - 1));
          } else {
            // Move up in 3-column channels grid (on small screens/TVs, handle layout columns dynamically)
            const cols = 3;
            setFocusedChannelIndex(prev => Math.max(0, prev - cols));
          }
          break;

        case "ArrowDown":
          e.preventDefault();
          if (focusedSection === "categories") {
            setFocusedCategoryIndex(prev => Math.min(categories.length - 1, prev + 1));
          } else {
            const cols = 3;
            setFocusedChannelIndex(prev => Math.min(filteredChannels.length - 1, prev + cols));
          }
          break;

        case "ArrowLeft":
          e.preventDefault();
          if (focusedSection === "channels") {
            if (focusedChannelIndex % 3 === 0) {
              // Move focus back to categories sidebar
              setFocusedSection("categories");
            } else {
              setFocusedChannelIndex(prev => Math.max(0, prev - 1));
            }
          }
          break;

        case "ArrowRight":
          e.preventDefault();
          if (focusedSection === "categories") {
            setFocusedSection("channels");
            setFocusedChannelIndex(0);
          } else {
            setFocusedChannelIndex(prev => Math.min(filteredChannels.length - 1, prev + 1));
          }
          break;

        case "Enter":
          e.preventDefault();
          if (focusedSection === "categories") {
            setSelectedCategory(categories[focusedCategoryIndex]);
            setFocusedSection("channels");
            setFocusedChannelIndex(0);
          } else {
            if (filteredChannels[focusedChannelIndex]) {
              setActiveChannel(filteredChannels[focusedChannelIndex]);
            }
          }
          break;

        case "Backspace":
        case "Escape":
          e.preventDefault();
          // Reset filters or clear section
          if (focusedSection === "channels") {
            setFocusedSection("categories");
          }
          break;
      }
    };

    window.addEventListener("keydown", handleTvKeys);
    return () => {
      window.removeEventListener("keydown", handleTvKeys);
    };
  }, [isTvMode, focusedSection, focusedCategoryIndex, focusedChannelIndex, categories, filteredChannels, activeChannel]);

  // Sync category state selection when focusing from TV Index
  useEffect(() => {
    if (isTvMode && focusedSection === "categories" && categories[focusedCategoryIndex]) {
      setSelectedCategory(categories[focusedCategoryIndex]);
      setFocusedChannelIndex(0);
    }
  }, [focusedCategoryIndex, isTvMode, focusedSection]);

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col selection:bg-indigo-500 selection:text-black font-sans">
      
      {/* Upper premium bar / Status */}
      <header className="px-6 md:px-10 py-5 bg-[#0a0a0a] border-b border-white/10 flex flex-wrap items-center justify-between gap-6 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <div className="text-indigo-500 font-black text-3xl tracking-tighter italic">EXO</div>
          <div className="h-6 w-[1px] bg-white/20" />
          <div>
            <h1 className="font-black text-sm md:text-base text-white tracking-widest uppercase flex items-center gap-2">
              ExoPlayer IPTV Player <span className="text-[10px] font-black px-2 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded">HD v1.2</span>
            </h1>
            <p className="text-[10px] uppercase tracking-wider text-white/40">মোবাইল ও স্মার্ট টিভি ফ্রেন্ডলি প্লেয়ার</p>
          </div>
        </div>

        {/* View togglers & APK buttons */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4">
          {/* TV / Mobile Mode Switch */}
          <div className="flex items-center bg-black/60 border border-white/10 p-1 rounded-2xl">
            <button
              onClick={() => setIsTvMode(false)}
              className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                !isTvMode 
                  ? "bg-indigo-600 text-white shadow-xl shadow-indigo-500/20" 
                  : "text-white/40 hover:text-white"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> MOBILE
            </button>
            <button
              onClick={() => setIsTvMode(true)}
              className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                isTvMode 
                  ? "bg-indigo-600 text-white shadow-xl shadow-indigo-500/20" 
                  : "text-white/40 hover:text-white"
              }`}
            >
              <Tv className="w-3.5 h-3.5" /> TV MODE
            </button>
          </div>

          {/* About APK Info Trigger */}
          <button
            onClick={() => setIsApkModalOpen(true)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-2xl flex items-center gap-2 transition-all shadow-xl hover:shadow-indigo-500/20 hover:scale-[1.02] cursor-pointer"
          >
            <Download className="w-4 h-4 stroke-[2.5]" /> APK DOWNLOAD
          </button>
        </div>
      </header>

      {/* Hero Banner header with Big Bold Title */}
      <div className="px-6 md:px-10 pt-10 pb-2 max-w-7xl w-full mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none">
              Live <span className="text-indigo-500">Stream</span>
            </h2>
            <p className="text-white/40 font-bold tracking-widest text-xs uppercase">আপনার প্রিয় চ্যানেলগুলো যেকোনো গিটহাব বা M3U লিংক দিয়ে ফ্রিতে দেখুন</p>
          </div>

          {/* Custom M3U Link Input Form (compact inside the hero header) */}
          <div className="w-full md:w-96 flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.2em] font-black text-indigo-400">Import GitHub M3U Playlist</label>
            <form onSubmit={handleCustomPlaylistSubmit} className="relative flex items-center">
              <input
                type="url"
                placeholder="https://github.com/.../playlist.m3u"
                value={playlistUrl}
                onChange={(e) => setPlaylistUrl(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-4 pr-24 py-3.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all font-mono"
                required
              />
              <button
                type="submit"
                disabled={isLoading}
                className="absolute right-2 bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-white transition-all cursor-pointer"
              >
                {isLoading ? "LOAD..." : "FETCH"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-10 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column (Presets & categories sidebar) */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
          
          {/* Preset Playlists Selector with premium black cards */}
          <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-3xl space-y-4">
            <div className="flex items-center gap-2 text-white font-black text-xs uppercase tracking-widest">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <h3>প্রিসেট প্লেলিস্টসমূহ</h3>
            </div>
            <div className="space-y-2">
              {PRESET_PLAYLISTS.map((preset) => {
                const isSelected = currentPlaylistName === preset.name;
                return (
                  <button
                    key={preset.url}
                    onClick={() => loadPlaylistFromUrl(preset.url, preset.name)}
                    className={`w-full text-left p-4 rounded-2xl transition-all border flex flex-col justify-start gap-1.5 cursor-pointer ${
                      isSelected
                        ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                        : "bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10 text-neutral-400 hover:text-white"
                    }`}
                  >
                    <span className="text-xs font-black uppercase tracking-wide flex items-center gap-1.5">
                      {preset.name}
                      {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                    </span>
                    <span className="text-[10px] text-white/40 leading-normal font-medium">
                      {preset.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Standard Sidebar Categories List (only displayed in Touch/Mobile Mode) */}
          {!isTvMode && categories.length > 0 && (
            <div className="hidden lg:block p-6 bg-[#0a0a0a] border border-white/10 rounded-3xl space-y-4">
              <div className="flex items-center gap-2 text-white font-black text-xs uppercase tracking-widest">
                <List className="w-4 h-4 text-indigo-500" />
                <h3>ক্যাটেগরি পছন্দ করুন</h3>
              </div>
              <div className="max-h-[300px] overflow-y-auto space-y-1.5 pr-1">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  const catCount = cat === "All" 
                    ? channels.length 
                    : cat === "Favorites" 
                    ? favorites.length 
                    : channels.filter(ch => ch.category === cat).length;

                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setFocusedChannelIndex(0);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 text-white font-black"
                          : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span className="truncate">{cat === "All" ? "সব চ্যানেল" : cat === "Favorites" ? "ফেভারিটস" : cat}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isSelected ? "bg-indigo-800 text-white" : "bg-white/5 text-white/40"
                      }`}>
                        {catCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Instruction helper */}
          <div className="p-5 bg-white/5 border border-white/10 rounded-3xl text-[10px] text-white/40 leading-relaxed font-mono">
            ℹ️ ExoPlayer Engine optimizes direct link bindings and low latency buffers automatically. Use raw channels list for best performances.
          </div>

        </div>

        {/* Right Section: Interactive Channels and Virtual TV Controls */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* Live Status indicator & Search Bar */}
          <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold">বর্তমান প্লেলিস্ট:</div>
              <div className="text-sm font-black text-indigo-400 mt-1 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                {currentPlaylistName.toUpperCase()} ({filteredChannels.length} চ্যানেল)
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="চ্যানেলের নাম খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-3 rounded-2xl bg-black border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-indigo-500 transition-all font-bold"
              />
            </div>
          </div>

          {/* TV MODE REMOTE LAYOUT (TV remote simulator) */}
          {isTvMode && (
            <div className="p-5 bg-indigo-950/20 border border-indigo-500/20 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center md:text-left">
                <h4 className="text-sm font-black text-white flex items-center justify-center md:justify-start gap-2 uppercase tracking-wider">
                  <Tv className="w-4 h-4 text-indigo-400 animate-pulse" /> TV Remote Control Active
                </h4>
                <p className="text-xs text-white/60 leading-relaxed">
                  আপনার কিবোর্ডের <span className="text-indigo-400 font-mono font-bold">Arrow Keys (Up, Down, Left, Right)</span> দিয়ে ব্রাউজ করুন এবং <span className="text-indigo-400 font-mono font-bold">Enter</span> প্রেস করে প্লে করুন।
                </p>
              </div>

              {/* Virtual D-Pad / Remote Simulator for TV experience test on Mobile/Web */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider mr-1">Remote Simulator:</span>
                <div className="grid grid-cols-3 gap-1 bg-black/80 p-2 rounded-2xl border border-white/10">
                  <div />
                  <button
                    onClick={() => {
                      const event = new KeyboardEvent("keydown", { key: "ArrowUp" });
                      window.dispatchEvent(event);
                    }}
                    className="p-2 bg-white/5 hover:bg-white/15 text-white rounded hover:text-indigo-400 transition-all text-xs text-center cursor-pointer font-bold"
                  >
                    ▲
                  </button>
                  <div />

                  <button
                    onClick={() => {
                      const event = new KeyboardEvent("keydown", { key: "ArrowLeft" });
                      window.dispatchEvent(event);
                    }}
                    className="p-2 bg-white/5 hover:bg-white/15 text-white rounded hover:text-indigo-400 transition-all text-xs text-center cursor-pointer font-bold"
                  >
                    ◀
                  </button>
                  <button
                    onClick={() => {
                      const event = new KeyboardEvent("keydown", { key: "Enter" });
                      window.dispatchEvent(event);
                    }}
                    className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded transition-all text-[10px] text-center font-black px-2.5 cursor-pointer"
                  >
                    OK
                  </button>
                  <button
                    onClick={() => {
                      const event = new KeyboardEvent("keydown", { key: "ArrowRight" });
                      window.dispatchEvent(event);
                    }}
                    className="p-2 bg-white/5 hover:bg-white/15 text-white rounded hover:text-indigo-400 transition-all text-xs text-center cursor-pointer font-bold"
                  >
                    ▶
                  </button>

                  <div />
                  <button
                    onClick={() => {
                      const event = new KeyboardEvent("keydown", { key: "ArrowDown" });
                      window.dispatchEvent(event);
                    }}
                    className="p-2 bg-white/5 hover:bg-white/15 text-white rounded hover:text-indigo-400 transition-all text-xs text-center cursor-pointer font-bold"
                  >
                    ▼
                  </button>
                  <button
                    onClick={() => {
                      const event = new KeyboardEvent("keydown", { key: "Backspace" });
                      window.dispatchEvent(event);
                    }}
                    className="p-2 bg-red-950/40 text-red-400 hover:bg-red-900/30 rounded transition-all text-[9px] text-center font-bold cursor-pointer"
                    title="ব্যাক"
                  >
                    BACK
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TV MODE SPLIT VIEW (Sidebar with high visibility selected states) */}
          {isTvMode ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-[#0a0a0a] border border-white/10 p-6 rounded-[2rem] min-h-[480px]">
              {/* TV Category sidebar */}
              <div className="md:col-span-1 space-y-1.5 border-r border-white/10 pr-4">
                <div className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-2 mb-3">
                  ক্যাটেগরি তালিকা
                </div>
                {categories.map((cat, index) => {
                  const isFocused = focusedSection === "categories" && focusedCategoryIndex === index;
                  const isSelected = selectedCategory === cat;

                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setFocusedCategoryIndex(index);
                        setFocusedSection("channels");
                        setFocusedChannelIndex(0);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-between cursor-pointer ${
                        isFocused
                          ? "bg-indigo-600 text-white ring-2 ring-indigo-400"
                          : isSelected
                          ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                          : "text-white/40 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span className="truncate">{cat === "All" ? "সব চ্যানেল" : cat === "Favorites" ? "ফেভারিটস" : cat}</span>
                      {isFocused && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </button>
                  );
                })}
              </div>

              {/* TV Channels Grid */}
              <div className="md:col-span-3 flex flex-col">
                <div className="flex items-center justify-between mb-4 text-[10px] font-black text-white/40 uppercase tracking-widest">
                  <span>চ্যানেল গ্রিড ({filteredChannels.length})</span>
                  {focusedSection === "channels" && (
                    <span className="text-indigo-400 animate-pulse font-mono lowercase tracking-wide">remote focus target active</span>
                  )}
                </div>

                {isLoading ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-indigo-500">
                    <RefreshCw className="w-10 h-10 animate-spin text-indigo-500 mb-3" />
                    <p className="text-xs text-white/40 uppercase font-bold tracking-widest">লোড হচ্ছে...</p>
                  </div>
                ) : filteredChannels.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-white/30">
                    <AlertCircle className="w-8 h-8 mb-2 text-white/20" />
                    <p className="text-xs uppercase font-bold tracking-widest">কোনো চ্যানেল পাওয়া যায়নি!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {filteredChannels.map((channel, index) => {
                      const isFocused = focusedSection === "channels" && focusedChannelIndex === index;
                      const isFavorite = favorites.includes(channel.id);

                      return (
                        <ChannelCard
                          key={channel.id}
                          channel={channel}
                          isFocused={isFocused}
                          isFavorite={isFavorite}
                          onSelect={() => setActiveChannel(channel)}
                          onToggleFavorite={() => toggleFavorite(channel.id)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* MOBILE / DESKTOP NORMAL GRID VIEW */
            <>
              {/* Horizontal category chips on mobile screens */}
              <div className="lg:hidden flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-white/5 text-white/40 hover:text-white"
                      }`}
                    >
                      {cat === "All" ? "সব চ্যানেল" : cat === "Favorites" ? "★ ফেভারিট" : cat}
                    </button>
                  );
                })}
              </div>

              {isLoading ? (
                <div className="p-16 bg-[#0a0a0a] border border-white/10 rounded-3xl flex flex-col items-center justify-center text-indigo-500 shadow-2xl">
                  <RefreshCw className="w-10 h-10 animate-spin text-indigo-500 mb-3" />
                  <p className="text-sm text-white/40 uppercase font-bold tracking-widest">প্লেলিস্টের চ্যানেলসমূহ লোড হচ্ছে...</p>
                </div>
              ) : filteredChannels.length === 0 ? (
                <div className="p-16 bg-[#0a0a0a] border border-white/10 rounded-3xl flex flex-col items-center justify-center text-center text-white/30 shadow-2xl">
                  <AlertCircle className="w-10 h-10 mb-3 text-white/20" />
                  <h4 className="font-black text-white text-lg uppercase tracking-wide mb-1">কোনো চ্যানেল পাওয়া যায়নি!</h4>
                  <p className="text-xs text-white/40">অন্য কোনো ক্যাটেগরি বা নাম দিয়ে সন্ধান করুন।</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredChannels.map((channel) => {
                    const isFavorite = favorites.includes(channel.id);
                    return (
                      <ChannelCard
                        key={channel.id}
                        channel={channel}
                        isFocused={false}
                        isFavorite={isFavorite}
                        onSelect={() => setActiveChannel(channel)}
                        onToggleFavorite={() => toggleFavorite(channel.id)}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}

        </div>

      </main>

      {/* Footer information block */}
      <footer className="px-6 md:px-10 py-8 bg-[#0a0a0a] border-t border-white/10 text-center text-xs text-white/40 mt-auto space-y-2">
        <p>© 2026 ExoPlayer Premium Web IPTV. All Public Stream Rights Reserved by their original contributors.</p>
        <p className="max-w-2xl mx-auto text-[10px] text-white/30 leading-relaxed font-mono">
          Disclaimer: This application functions purely as an IPTV media link player based on parsed M3U playlist directories. All streaming links and television channels displayed are parsed directly from public GitHub resources or third-party web content without host endorsement.
        </p>
      </footer>

      {/* Full Screen Premium Video Player Overlay */}
      {activeChannel && (
        <VideoPlayer
          channel={activeChannel}
          onClose={() => setActiveChannel(null)}
          onNextChannel={playNextChannel}
          onPrevChannel={playPrevChannel}
        />
      )}

      {/* About APK Information Modal */}
      <AboutApkModal
        isOpen={isApkModalOpen}
        onClose={() => setIsApkModalOpen(false)}
      />
    </div>
  );
}
