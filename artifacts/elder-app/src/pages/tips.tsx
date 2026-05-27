import { useState } from "react";
import { Lightbulb, ChevronLeft, ChevronRight, Droplets, Moon, Activity, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";

const TIPS = [
  {
    id: 1,
    title: "Drink Water",
    content: "Remember to drink a glass of water with every meal. Staying hydrated gives you more energy throughout the day.",
    icon: Droplets,
    color: "text-blue-500 bg-blue-50"
  },
  {
    id: 2,
    title: "Gentle Movement",
    content: "Try to stand up and walk around the room during TV commercial breaks. Small steps add up!",
    icon: Activity,
    color: "text-emerald-500 bg-emerald-50"
  },
  {
    id: 3,
    title: "Restful Sleep",
    content: "Avoid drinking coffee or strong tea after 3:00 PM to help you sleep better tonight.",
    icon: Moon,
    color: "text-indigo-500 bg-indigo-50"
  },
  {
    id: 4,
    title: "Healthy Eating",
    content: "Try adding a colorful fruit or vegetable to your next meal. Colors mean more vitamins!",
    icon: Utensils,
    color: "text-orange-500 bg-orange-50"
  },
  {
    id: 5,
    title: "Mind and Memory",
    content: "Reading a book, doing a puzzle, or writing a letter helps keep your mind sharp and active.",
    icon: Lightbulb,
    color: "text-amber-500 bg-amber-50"
  }
];

export default function TipsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const tip = TIPS[currentIndex];
  const Icon = tip.icon;

  const nextTip = () => {
    setCurrentIndex((prev) => (prev + 1) % TIPS.length);
  };

  const prevTip = () => {
    setCurrentIndex((prev) => (prev - 1 + TIPS.length) % TIPS.length);
  };

  return (
    <div className="p-6 max-w-md mx-auto min-h-[calc(100dvh-88px)] flex flex-col animate-in fade-in duration-500">
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-primary mb-2">Daily Tips</h1>
        <p className="text-[20px] text-muted-foreground font-medium">
          Simple ideas for a healthy day.
        </p>
      </header>

      <div className="flex-1 flex flex-col justify-center pb-12">
        <div className="bg-white rounded-[2rem] p-8 border-2 border-border shadow-md relative">
          <div className={`absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${tip.color}`}>
            <Icon size={40} strokeWidth={2.5} />
          </div>
          
          <div className="mt-10 text-center">
            <h2 className="text-3xl font-bold text-primary mb-6">{tip.title}</h2>
            <p className="text-[24px] leading-relaxed text-primary/80 font-medium">
              {tip.content}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-10 px-4">
          <button 
            onClick={prevTip}
            className="w-16 h-16 rounded-full bg-white border-2 border-border flex items-center justify-center text-primary active:scale-95 transition-all shadow-sm"
            aria-label="Previous tip"
          >
            <ChevronLeft size={36} strokeWidth={3} />
          </button>
          
          <span className="text-[20px] font-bold text-muted-foreground">
            {currentIndex + 1} of {TIPS.length}
          </span>
          
          <button 
            onClick={nextTip}
            className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white active:scale-95 transition-all shadow-md"
            aria-label="Next tip"
          >
            <ChevronRight size={36} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}
