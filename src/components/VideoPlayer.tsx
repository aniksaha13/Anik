import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { 
  Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, 
  RotateCcw, AlertTriangle, Loader2, List, Tv,
  ChevronLeft, FastForward
} from "lucide-react";
import { Channel } from "../types";

interface VideoPlayerProps {
  channel: Channel | null;
  onClose: () => void;
  onNextChannel?: () => void;
  onPrevChannel?: () => void;
}

export default function VideoPlayer({ 
  channel, 
  onClose, 
  onNextChannel, 
  onPrevChannel 
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showControls, setShowControls] = useState(true);
  const [volume, setVolume] = useState(1); // 0 to 1
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<"fit" | "fill" | "stretch">("fit");
  const [bufferDetails, setBufferDetails] = useState<string>("");

  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-hide controls
  const resetControlsTimeout = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 4000); // Hide after 4 seconds
  };

  useEffect(() => {
    const handleMouseMove = () => {
      resetControlsTimeout();
    };

    window.addEventListener("mousemove", handleMouseMove);
    resetControlsTimeout();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  // Initialize stream
  useEffect(() => {
    if (!channel || !videoRef.current) return;

    setError(null);
    setIsLoading(true);
    setIsPlaying(true);
    setBufferDetails("কানেক্ট করা হচ্ছে...");

    // Clean up existing Hls instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const video = videoRef.current;
    const url = channel.url;

    // Standard hls.js check for .m3u8 or streaming URLs
    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90,
        maxBufferLength: 30
      });

      hlsRef.current = hls;
      hls.loadSource(url);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {
          setIsPlaying(false);
        });
        setIsLoading(false);
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          console.warn("Fatal HLS stream error:", data);
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setBufferDetails("নেটওয়ার্ক ত্রুটি, রিলোড করার চেষ্টা করা হচ্ছে...");
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              setBufferDetails("মিডিয়া ত্রুটি, রিকভার করার চেষ্টা করা হচ্ছে...");
              hls.recoverMediaError();
              break;
            default:
              setError("চ্যানেলটি চালু করা যাচ্ছে না। দয়া করে লিংক পরিবর্তন করুন বা অন্য চ্যানেল দেখুন।");
              setIsLoading(false);
              break;
          }
        }
      });

      hls.on(Hls.Events.FRAG_BUFFERED, (event, data) => {
        setIsLoading(false);
      });

    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Native Apple HLS support (Safari, iOS, some Android browsers)
      video.src = url;
      video.addEventListener("loadedmetadata", () => {
        video.play().catch(() => {
          setIsPlaying(false);
        });
        setIsLoading(false);
      });

      video.addEventListener("error", () => {
        setError("চ্যানেলটি চালু করা যাচ্ছে না। দয়া করে লিংক পরিবর্তন করুন বা অন্য চ্যানেল দেখুন।");
        setIsLoading(false);
      });
    } else {
      // Fallback for direct MP4/WebM files
      video.src = url;
      video.addEventListener("loadedmetadata", () => {
        video.play().catch(() => {
          setIsPlaying(false);
        });
        setIsLoading(false);
      });

      video.addEventListener("error", () => {
        setError("প্লে করতে ব্যর্থ! ব্রাউজারটি এই স্ট্রিম ফরম্যাট সাপোর্ট করে না।");
        setIsLoading(false);
      });
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [channel]);

  // Sync volume & mute state
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
    resetControlsTimeout();
  };

  // Keyboard controls (ExoPlayer TV Style)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      resetControlsTimeout();
      switch (e.key) {
        case " ":
        case "Enter":
          // If we are currently focusing the video container, toggle play
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowUp":
          e.preventDefault();
          setVolume(prev => Math.min(1, prev + 0.1));
          setIsMuted(false);
          break;
        case "ArrowDown":
          e.preventDefault();
          setVolume(prev => Math.max(0, prev - 0.1));
          break;
        case "ArrowRight":
          // Next channel on Right Arrow in player
          if (onNextChannel) {
            e.preventDefault();
            onNextChannel();
          }
          break;
        case "ArrowLeft":
          // Prev channel on Left Arrow in player
          if (onPrevChannel) {
            e.preventDefault();
            onPrevChannel();
          }
          break;
        case "Escape":
        case "Backspace":
          e.preventDefault();
          onClose();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPlaying, onNextChannel, onPrevChannel, volume]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
    resetControlsTimeout();
  };

  const handleFullscreenToggle = () => {
    const container = document.getElementById("exoplayer-container");
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(err => {
        console.error("Fullscreen failed:", err);
      });
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
    resetControlsTimeout();
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  const changeAspectRatio = () => {
    const ratios: ("fit" | "fill" | "stretch")[] = ["fit", "fill", "stretch"];
    const currentIndex = ratios.indexOf(aspectRatio);
    const nextIndex = (currentIndex + 1) % ratios.length;
    setAspectRatio(ratios[nextIndex]);
    resetControlsTimeout();
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    // Trigger video load reload
    const current = channel;
    // Set state back and forth to force update
    if (videoRef.current && hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    const video = videoRef.current;
    if (video) {
      video.src = "";
      setTimeout(() => {
        if (current) {
          setIsLoading(true);
          if (Hls.isSupported()) {
            const hls = new Hls();
            hlsRef.current = hls;
            hls.loadSource(current.url);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              video.play().catch(() => {});
              setIsLoading(false);
            });
          } else {
            video.src = current.url;
            video.load();
            video.play().catch(() => {});
          }
        }
      }, 100);
    }
  };

  if (!channel) return null;

  // CSS classes for different aspect ratios
  const getAspectClass = () => {
    switch (aspectRatio) {
      case "fill":
        return "w-full h-full object-cover";
      case "stretch":
        return "w-full h-full object-fill";
      case "fit":
      default:
        return "w-full h-full object-contain";
    }
  };

  return (
    <div 
      id="exoplayer-container"
      className="fixed inset-0 z-40 bg-black flex items-center justify-center select-none overflow-hidden"
      onClick={resetControlsTimeout}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className={`${getAspectClass()} transition-all duration-300`}
        playsInline
        autoPlay
        onClick={(e) => {
          e.stopPropagation();
          togglePlay();
        }}
      />

      {/* Loading overlay */}
      {isLoading && !error && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center text-indigo-400 gap-4">
          <Loader2 className="w-16 h-16 animate-spin text-indigo-500" />
          <div className="text-sm font-black uppercase tracking-widest text-neutral-300 animate-pulse">
            {bufferDetails || "বাফারিং হচ্ছে..."}
          </div>
          <div className="text-xs text-white/40 max-w-md text-center px-4 uppercase font-bold tracking-wider leading-relaxed">
            {channel.name} <br />
            <span className="text-[10px] text-indigo-400/80">সংযোগ করা হচ্ছে। লোড হতে ৫-১০ সেকেন্ড সময় নিতে পারে।</span>
          </div>
        </div>
      )}

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center p-6 text-center text-neutral-200">
          <div className="w-16 h-16 rounded-[2rem] bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-4 animate-pulse">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h4 className="text-2xl font-black text-white uppercase tracking-tight mb-2">STREAM PLAYBACK FAILED</h4>
          <p className="text-sm text-neutral-400 max-w-md leading-relaxed mb-6 font-mono">
            {error}
          </p>
          <div className="flex gap-4">
            <button
              onClick={handleRetry}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider text-xs transition-all shadow-xl hover:shadow-indigo-500/20 cursor-pointer flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> RETRY
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-black uppercase tracking-wider text-xs transition-all cursor-pointer"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}

      {/* Custom ExoPlayer-styled Controls Hud */}
      <div 
        className={`absolute inset-0 flex flex-col justify-between p-8 transition-opacity duration-300 pointer-events-none bg-gradient-to-t from-black via-black/30 to-black/90 ${
          showControls ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between w-full pointer-events-auto">
          <div className="flex items-center gap-4">
            <button 
              onClick={onClose}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-white transition-all border border-white/10 backdrop-blur-md cursor-pointer"
              title="ফিরে যান"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              {channel.logo ? (
                <img 
                  src={channel.logo} 
                  alt="" 
                  className="w-12 h-12 object-contain rounded-xl bg-[#0a0a0a] border border-white/10 p-1.5"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-black text-lg">
                  {channel.name[0].toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="text-white font-black text-lg md:text-xl tracking-tight drop-shadow-md uppercase">
                  {channel.name}
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] uppercase font-black tracking-widest bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded">
                    {channel.category}
                  </span>
                  <span className="text-[10px] text-white/40 flex items-center gap-1 font-mono uppercase tracking-wider font-bold">
                    <Tv className="w-3.5 h-3.5 text-indigo-500" /> ExoPlayer Engine
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats / Info */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="px-4 py-2 rounded-xl bg-black/60 border border-white/10 text-[10px] text-white/60 backdrop-blur-md font-mono flex items-center gap-2 font-black uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              LIVE STREAM
            </div>
          </div>
        </div>

        {/* Center Controls (Next, Play/Pause, Prev) */}
        <div className="flex items-center justify-center gap-6 md:gap-10 pointer-events-auto">
          {onPrevChannel && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPrevChannel();
              }}
              className="p-4 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all border border-white/10 backdrop-blur-md cursor-pointer hover:scale-105"
              title="পূর্ববর্তী চ্যানেল"
            >
              <FastForward className="w-6 h-6 rotate-180" />
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            className="p-6 md:p-7 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-2xl hover:shadow-indigo-500/40 cursor-pointer transform hover:scale-105 flex items-center justify-center"
            title={isPlaying ? "বিরতি" : "চালু করুন"}
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 fill-white stroke-white" />
            ) : (
              <Play className="w-8 h-8 fill-white stroke-white pl-1" />
            )}
          </button>

          {onNextChannel && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNextChannel();
              }}
              className="p-4 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all border border-white/10 backdrop-blur-md cursor-pointer hover:scale-105"
              title="পরবর্তী চ্যানেল"
            >
              <FastForward className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Bottom bar controls */}
        <div className="flex flex-col gap-3 pointer-events-auto">
          <div className="flex flex-wrap items-center justify-between w-full gap-4 pt-4 border-t border-white/10">
            {/* Left Controls: Volume & Aspect Ratio */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 group/volume bg-black/60 border border-white/10 px-4 py-2 rounded-2xl backdrop-blur-md">
                <button
                  onClick={toggleMute}
                  className="p-1 rounded text-white/80 hover:text-white transition-all cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-5 h-5 text-red-400" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    setIsMuted(false);
                    resetControlsTimeout();
                  }}
                  className="w-16 md:w-24 accent-indigo-500 h-1 rounded-lg cursor-pointer bg-neutral-700 hover:bg-neutral-600 transition-all"
                />
                <span className="text-[10px] font-mono text-white/40 w-6">
                  {isMuted ? "0%" : `${Math.round(volume * 100)}%`}
                </span>
              </div>

              {/* Aspect Ratio Switcher */}
              <button
                onClick={changeAspectRatio}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-black/60 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-all text-xs font-bold backdrop-blur-md cursor-pointer font-mono uppercase tracking-wide"
                title="অ্যাসপেক্ট রেশিও"
              >
                <Tv className="w-4 h-4 text-indigo-400" />
                <span>Aspect: {aspectRatio}</span>
              </button>
            </div>

            {/* Middle Indicator: remote instructions */}
            <div className="hidden md:block text-[11px] text-white/40 uppercase tracking-widest font-black">
              <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-white font-mono text-xs">▲</span>/
              <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-white font-mono text-xs">▼</span> VOLUME 
              <span className="mx-3">|</span>
              <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-white font-mono text-xs">◀</span>/
              <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-white font-mono text-xs">▶</span> CH CHANGE
            </div>

            {/* Right Controls: Fullscreen */}
            <button
              onClick={handleFullscreenToggle}
              className="p-3 rounded-2xl bg-black/60 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-all backdrop-blur-md cursor-pointer"
              title={isFullscreen ? "ফুলস্ক্রিন থেকে বের হন" : "ফুলস্ক্রিন করুন"}
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
