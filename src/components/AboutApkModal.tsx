import { motion, AnimatePresence } from "motion/react";
import { X, Download, Smartphone, Tv, Sparkles, AlertTriangle, ArrowRight, ExternalLink } from "lucide-react";

interface AboutApkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AboutApkModal({ isOpen, onClose }: AboutApkModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          {/* Backdrop click */}
          <div className="absolute inset-0" onClick={onClose} />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl z-10 font-sans text-neutral-200"
          >
            {/* Header */}
            <div className="flex justify-between items-center px-8 py-6 border-b border-white/5 bg-black">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                  <Download className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-white uppercase tracking-tight">APK & INSTALLATION GUIDE</h3>
                  <p className="text-xs text-white/40 uppercase tracking-wider">মোবাইল ও স্মার্ট টিভিতে ব্যবহারের জন্য</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 max-h-[70vh] overflow-y-auto space-y-6">
              {/* Alert box */}
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex gap-3 text-amber-200 text-sm">
                <AlertTriangle className="w-6 h-6 shrink-0 text-amber-400" />
                <div>
                  <span className="font-black uppercase tracking-wider">গুরুত্বপূর্ণ তথ্য:</span> এটি একটি ক্লাউড ডেভেলপমেন্ট প্ল্যাটফর্ম, তাই এখান থেকে সরাসরি সরাসরি `.apk` ফাইল ডাউনলোড করা সম্ভব নয়। তবে নিচের সহজ গাইড ব্যবহার করে আপনি নিজেই ১ মিনিটে এটিকে প্রফেশনাল অ্যান্ড্রয়েড অ্যাপ বা APK-তে রূপান্তর করতে পারেন!
                </div>
              </div>

              {/* Method 1: PWA (Recommended, No APK required) */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-white font-black text-base uppercase tracking-tight">
                  <Smartphone className="w-5 h-5 text-indigo-400" />
                  <h4>পদ্ধতি ১: হোম স্ক্রিনে যোগ করুন (সবচেয়ে সহজ ও সেরা)</h4>
                </div>
                <div className="pl-7 text-sm text-neutral-300 space-y-2">
                  <p>এটি একটি প্রগ্রেসিভ ওয়েব অ্যাপ (PWA)। কোন কিছু ডাউনলোড না করেই এটিকে আপনার ফোন বা টিভিতে অ্যাপের মতো ইনস্টল করতে পারেন:</p>
                  <ul className="list-disc pl-5 space-y-1.5 text-neutral-400">
                    <li>আপনার ফোনের <span className="text-white font-bold">Chrome ব্রাউজার</span> দিয়ে এই লিংকে প্রবেশ করুন।</li>
                    <li>ডানদিকের থ্রি-ডট (Menu) অপশনে ক্লিক করুন।</li>
                    <li><span className="text-indigo-400 font-black">"Add to Home Screen"</span> বা <span className="text-indigo-400 font-black">"Install App"</span> অপশনটিতে ক্লিক করুন।</li>
                    <li>ব্যাস! এটি আপনার মোবাইলের হোম স্ক্রিনে একটি অ্যাপ আইকন হিসেবে যোগ হয়ে যাবে এবং ফুল স্ক্রিন টিভি এক্সপেরিয়েন্স পাবেন।</li>
                  </ul>
                </div>
              </div>

              <hr className="border-white/5" />

              {/* Method 2: Convert to APK */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-white font-black text-base uppercase tracking-tight">
                  <Tv className="w-5 h-5 text-indigo-400" />
                  <h4>পদ্ধতি ২: ১ মিনিটে APK তৈরি করুন (টিভি এবং মোবাইলের জন্য)</h4>
                </div>
                <div className="pl-7 text-sm text-neutral-300 space-y-4">
                  <p>আপনি যদি টিভিতে পেনড্রাইভ দিয়ে বা মোবাইলে সরাসরি <span className="text-white font-bold">.apk</span> ইনস্টল করতে চান, তবে নিচের উপায়ে খুব সহজে APK বানিয়ে নিন:</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Step A */}
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div className="text-xs text-white/40 font-black uppercase tracking-wider mb-1">ধাপ ১: সোর্স কোড ডাউনলোড</div>
                      <p className="text-xs text-neutral-300">
                        স্ক্রিনের উপরে ডানদিকের সেটিংস থেকে <span className="text-indigo-400 font-bold">Export</span> বাটনে ক্লিক করে পুরো প্রজেক্টের জিপ ফাইল (ZIP) ডাউনলোড করুন।
                      </p>
                    </div>

                    {/* Step B */}
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div className="text-xs text-white/40 font-black uppercase tracking-wider mb-1">ধাপ ২: APK-তে রূপান্তর</div>
                      <p className="text-xs text-neutral-300">
                        অনলাইন ফ্রি কনভার্টার যেমন <span className="text-indigo-400 font-bold">Web2APK.com</span> বা <span className="text-indigo-400 font-bold">AppMySite</span> এ গিয়ে এই লাইভ লিংকটি সাবমিট করে এক ক্লিকে সম্পূর্ণ নিজস্ব APK ডাউনলোড করে নিন।
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-indigo-950/20 border border-indigo-900/40 rounded-2xl flex items-center justify-between text-xs">
                    <div>
                      <div className="text-neutral-400 font-bold">আপনার ব্যবহার করার জন্য লাইভ লিংক:</div>
                      <div className="text-indigo-300 select-all font-mono mt-0.5">{window.location.origin}</div>
                    </div>
                    <button 
                      onClick={() => navigator.clipboard.writeText(window.location.origin)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black uppercase tracking-wider transition-all text-[11px] cursor-pointer"
                    >
                      কপি লিংক
                    </button>
                  </div>
                </div>
              </div>

              <hr className="border-white/5" />

              {/* Smart TV Specific Tip */}
              <div className="p-5 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                <div className="flex items-center gap-1.5 text-white font-black text-sm uppercase tracking-wide">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <h5>স্মার্ট টিভিতে রিমোট দিয়ে খেলার স্পেশাল মোড</h5>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  এই অ্যাপ্লিকেশনটিতে একটি বিশেষ <span className="text-white font-bold">TV Remote Mode</span> যুক্ত করা হয়েছে। কিবোর্ড বা টিভি রিমোটের <span className="text-indigo-400 font-bold">Arrow Keys (Up, Down, Left, Right), Enter, এবং Backspace/Escape</span> বাটন প্রেস করে আপনি স্ক্রিনে কোনো টাচ বা মাউস ছাড়াই একদম প্রফেশনাল টিভির মতো চ্যানেল পরিবর্তন, ক্যাটাগরি ব্রাউজ ও সাউন্ড কন্ট্রোল করতে পারবেন!
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-5 border-t border-white/5 bg-black flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-lg hover:shadow-indigo-500/20 cursor-pointer"
              >
                বুঝেছি, ধন্যবাদ!
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

