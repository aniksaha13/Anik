import React from "react";
import { Play, Star, Tv, Radio } from "lucide-react";
import { Channel } from "../types";

interface ChannelCardProps {
  channel: Channel;
  isFocused: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
}

export default function ChannelCard({
  channel,
  isFocused,
  isFavorite,
  onSelect,
  onToggleFavorite
}: ChannelCardProps) {
  return (
    <div
      onClick={onSelect}
      className={`group relative p-6 rounded-[2rem] transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between min-h-[160px] ${
        isFocused
          ? "bg-indigo-600 border border-indigo-400 shadow-2xl shadow-indigo-500/20 scale-[1.03] ring-1 ring-indigo-500/30 text-white"
          : "bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 text-neutral-200"
      }`}
    >
      {/* Favorite button absolute top-6 right-6 */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        className={`absolute top-5 right-5 p-2 rounded-xl border transition-all z-10 hover:scale-105 cursor-pointer ${
          isFavorite
            ? "bg-amber-500/20 border-amber-500/30 text-amber-400"
            : "bg-white/5 border-white/10 text-neutral-400 hover:text-white"
        }`}
        title={isFavorite ? "ফেভারিট থেকে বাদ দিন" : "ফেভারিটে যোগ করুন"}
      >
        <Star className={`w-3.5 h-3.5 ${isFavorite ? "fill-amber-400" : ""}`} />
      </button>

      {/* Top Section - Live state and category */}
      <div className="flex items-center gap-2 mb-4">
        <span className={`w-2 h-2 rounded-full animate-pulse ${isFocused ? "bg-white" : "bg-indigo-500"}`} />
        <span className={`text-[10px] font-black uppercase tracking-widest ${isFocused ? "text-indigo-200" : "text-white/60"}`}>
          {channel.category.toUpperCase()}
        </span>
      </div>

      {/* Main Channel details */}
      <div className="space-y-1">
        <div className={`text-[11px] font-bold uppercase tracking-widest ${isFocused ? "text-indigo-200" : "text-indigo-400"}`}>
          {channel.name.slice(0, 20)}
        </div>
        <h4 className="text-xl font-black uppercase tracking-tight line-clamp-1 truncate leading-none">
          {channel.name}
        </h4>
      </div>

      {/* Bottom overlay with Play button appearing on hover/focus */}
      <div className="mt-4 flex items-center justify-between pt-2 border-t border-white/5">
        <div className="flex items-center gap-2">
          {channel.logo ? (
            <img
              src={channel.logo}
              alt=""
              className="w-6 h-6 object-contain rounded bg-black/40 p-0.5 border border-white/5"
              onError={(e) => {
                (e.target as HTMLElement).style.display = "none";
              }}
              referrerPolicy="no-referrer"
            />
          ) : (
            <Radio className={`w-4 h-4 ${isFocused ? "text-white" : "text-white/40"}`} />
          )}
          <span className="text-[10px] font-bold text-white/40 italic">ExoPlayer HD</span>
        </div>

        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isFocused
              ? "bg-white text-indigo-950 scale-105"
              : "bg-white/15 text-white group-hover:bg-white group-hover:text-black group-hover:scale-105"
          }`}
        >
          <Play className="w-4 h-4 fill-current pl-0.5" />
        </div>
      </div>
    </div>
  );
}

