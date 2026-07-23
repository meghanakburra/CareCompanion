import { useState } from "react";
import { ChevronLeft, ChevronRight, Phone, Utensils, Shield, Heart, Smile, HelpCircle, Pill } from "lucide-react";
import { useVoiceGuide } from "@/lib/voice-guide";

type TipItem = {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconColorClass: string;
};

const TIPS_DATA: TipItem[] = [
  {
    title: "Stay Connected",
    description: "Add family and friends to your Contacts list so you can call them quickly whenever you want to chat.",
    icon: <Phone size={40} className="text-blue-600" />,
    iconColorClass: "bg-blue-50 border-blue-100",
  },
  {
    title: "Drink Water",
    description: "Keep a glass of water near your favorite chair. Taking small sips throughout the day helps keep your energy up.",
    icon: <Utensils size={40} className="text-teal-600" />,
    iconColorClass: "bg-teal-50 border-teal-100",
  },
  {
    title: "Stay Safe Indoors",
    description: "When it is very hot outside, keep your blinds down and use fans or air conditioning to stay cool.",
    icon: <Shield size={40} className="text-amber-600" />,
    iconColorClass: "bg-amber-50 border-amber-100",
  },
  {
    title: "Daily Movement",
    description: "Try doing some gentle stretches while sitting down or take a brief walk down the hallway to keep your joints happy.",
    icon: <Heart size={40} className="text-rose-600" />,
    iconColorClass: "bg-rose-50 border-rose-100",
  },
  {
    title: "Rest Well",
    description: "Taking a short 20-minute rest in the afternoon can help refresh your mind and give you strength for the evening.",
    icon: <Smile size={40} className="text-purple-600" />,
    iconColorClass: "bg-purple-50 border-purple-100",
  },
  {
    title: "Take Your Pills",
    description: "Keep your medication organized in a daily pillbox, and set a regular routine so you never miss a dose.",
    icon: <Pill size={40} className="text-emerald-600" />,
    iconColorClass: "bg-emerald-50 border-emerald-100",
  },
  {
    title: "Ask for Help",
    description: "If you're unsure about how to use a feature on your phone, don't hesitate to ask a family member or friend to show you.",
    icon: <HelpCircle size={40} className="text-indigo-600" />,
    iconColorClass: "bg-indigo-50 border-indigo-100",
  },
  {
    title: "Active Brain",
    description: "Try doing a crossword puzzle, reading a book, or playing a memory game today to give your mind a fun workout.",
    icon: <Smile size={40} className="text-orange-600" />,
    iconColorClass: "bg-orange-50 border-orange-100",
  },
  {
    title: "Secure Your Home",
    description: "Make sure your hallways and walkways are clear of loose rugs or clutter so you can move around safely.",
    icon: <Shield size={40} className="text-slate-600" />,
    iconColorClass: "bg-slate-50 border-slate-100",
  }
];

export default function DailyTipsPage() {
  const { voiceEnabled, speak } = useVoiceGuide();
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentTip = TIPS_DATA[currentIndex];

  const handleNext = () => {
    const nextIndex = (currentIndex + 1) % TIPS_DATA.length;
    setCurrentIndex(nextIndex);
    if (voiceEnabled) speak(`${TIPS_DATA[nextIndex].title}. ${TIPS_DATA[nextIndex].description}`);
  };

  const handlePrev = () => {
    const prevIndex = (currentIndex - 1 + TIPS_DATA.length) % TIPS_DATA.length;
    setCurrentIndex(prevIndex);
    if (voiceEnabled) speak(`${TIPS_DATA[prevIndex].title}. ${TIPS_DATA[prevIndex].description}`);
  };

  return (
    <div className="p-6 max-w-md mx-auto min-h-[calc(100vh-60px)] flex flex-col justify-between items-center bg-slate-50/40">

      {/* 💡 FIXED HEADER BLOCK */}
      <header className="w-full text-center pt-2 pb-2 block">
        <h1 className="text-[32px] font-black text-slate-900 tracking-tight">Daily Tips</h1>
        <p className="text-[19px] text-slate-500 font-semibold mt-1">
          Simple ideas for a healthy day.
        </p>
      </header>

      {/* 🃏 MAIN TIP CARD - mt-14 creates clean spacing down from the subtitle description */}
      <main 
        className={`w-full flex-1 grid grid-rows-[auto_1fr] items-center justify-items-center border-2 bg-white rounded-[2.5rem] px-8 pb-10 mt-14 mb-8 shadow-sm relative ${
          voiceEnabled ? "border-primary/40 cursor-pointer" : "border-slate-100"
        }`}
      >
        {/* 🔄 FIXED LOGO BADGE BLOCK */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
          <div className={`w-24 h-24 rounded-full border-4 border-white shadow-md flex items-center justify-center ${currentTip.iconColorClass}`}>
            {currentTip.icon}
          </div>
        </div>

        {/* 🛡️ STABLE SPACE SHIELD */}
        <div className="h-16 w-full row-start-1" aria-hidden="true" />

        {/* 📋 INNER CONTENT VIEW */}
        <div className="w-full flex flex-col items-center justify-center row-start-2 py-4">
          <h2 className="text-[28px] font-black text-slate-800 text-center mb-4 leading-tight">
            {currentTip.title}
          </h2>

          <p className="text-[20px] font-bold text-slate-600 text-center leading-relaxed px-2">
            {currentTip.description}
          </p>
        </div>
      </main>

      {/* 🧭 NAVIGATION FOOTER CONTROLS */}
      <footer className="w-full flex flex-col gap-5 items-center pb-2">
        <div className="flex gap-2.5 items-center h-2" aria-hidden="true">
          {TIPS_DATA.map((_, idx) => (
            <span 
              key={idx}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === currentIndex ? "w-8 bg-slate-900" : "w-2.5 bg-slate-200"
              }`}
            />
          ))}
        </div>

        <div className="w-full flex items-center justify-between gap-4">
          <button
            onClick={handlePrev}
            className="flex-1 h-[60px] flex items-center justify-center gap-1 border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-extrabold rounded-2xl text-[18px] active:scale-95 transition-transform"
          >
            <ChevronLeft size={20} />
            Back
          </button>

          <span className="text-[17px] font-bold text-slate-400 min-w-[55px] text-center tabular-nums">
            {currentIndex + 1} of {TIPS_DATA.length}
          </span>

          <button
            onClick={handleNext}
            className="flex-1 h-[60px] flex items-center justify-center gap-1 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-2xl text-[18px] active:scale-95 transition-transform"
          >
            Next
            <ChevronRight size={20} />
          </button>
        </div>
      </footer>

    </div>
  );
}