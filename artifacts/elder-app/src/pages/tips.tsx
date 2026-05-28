import { useState, useMemo } from "react";
import {
  Lightbulb, ChevronLeft, ChevronRight,
  Droplets, Moon, Activity, Utensils,
  Pill, Phone, Heart, Star,
  Clock, Shield, Wind
} from "lucide-react";

type Medication = {
  id: number;
  name: string;
  dosage: string;
  time: string;
  taken: boolean;
  colorIndex: number;
};

type Contact = {
  id: number;
  name: string;
  relation: string;
  phone: string;
  colorIndex: number;
};

type Tip = {
  id: string;
  title: string;
  content: string;
  icon: React.ElementType;
  color: string;
  personalized: boolean;
};

const GENERAL_TIPS: Tip[] = [
  {
    id: "g1",
    title: "Drink Water",
    content: "Drink a glass of water with every meal. Staying hydrated gives you more energy throughout the day.",
    icon: Droplets,
    color: "text-sky-blue-500 bg-sky-blue-50",
    personalized: false,
  },
  {
    id: "g2",
    title: "Gentle Movement",
    content: "Try to stand up and walk around the room during TV commercial breaks. Small steps add up!",
    icon: Activity,
    color: "text-mint-500 bg-mint-50",
    personalized: false,
  },
  {
    id: "g3",
    title: "Restful Sleep",
    content: "Avoid coffee or strong tea after 3 PM to help you sleep better tonight.",
    icon: Moon,
    color: "text-indigo-500 bg-indigo-50",
    personalized: false,
  },
  {
    id: "g4",
    title: "Healthy Eating",
    content: "Try adding a colourful fruit or vegetable to your next meal. Different colours mean more vitamins!",
    icon: Utensils,
    color: "text-orange-500 bg-orange-50",
    personalized: false,
  },
  {
    id: "g5",
    title: "Mind & Memory",
    content: "Reading a book, doing a puzzle, or writing a letter helps keep your mind sharp and active.",
    icon: Lightbulb,
    color: "text-amber-500 bg-amber-50",
    personalized: false,
  },
  {
    id: "g6",
    title: "Fresh Air",
    content: "Even opening a window for a few minutes can lift your mood and improve concentration.",
    icon: Wind,
    color: "text-sky-500 bg-sky-50",
    personalized: false,
  },
  {
    id: "g7",
    title: "Heart Health",
    content: "Deep, slow breaths for one minute can help lower blood pressure and calm your mind.",
    icon: Heart,
    color: "text-rose-500 bg-rose-50",
    personalized: false,
  },
  {
    id: "g8",
    title: "Stay Safe",
    content: "Good lighting prevents falls. Make sure hallways and bathrooms are well lit, especially at night.",
    icon: Shield,
    color: "text-violet-500 bg-violet-50",
    personalized: false,
  },
];

function buildPersonalizedTips(meds: Medication[], contacts: Contact[]): Tip[] {
  const tips: Tip[] = [];

  meds.forEach((med) => {
    tips.push({
      id: `med-remind-${med.id}`,
      title: `${med.name} Reminder`,
      content: `Don't forget your ${med.name} (${med.dosage}) scheduled for ${med.time}. Take it with a full glass of water.`,
      icon: Pill,
      color: "text-mint-600 bg-mint-50",
      personalized: true,
    });
  });

  if (meds.length >= 2) {
    tips.push({
      id: "med-multi",
      title: "Managing Multiple Medications",
      content: `You have ${meds.length} medications to take. A small pill organiser can help you keep track of what you've already taken each day.`,
      icon: Clock,
      color: "text-teal-600 bg-teal-50",
      personalized: true,
    });
  }

  if (meds.length >= 1) {
    tips.push({
      id: "med-water",
      title: "Medication & Water",
      content: "Always take your medications with a full glass of water — it helps your body absorb them properly and protects your stomach.",
      icon: Droplets,
      color: "text-cyan-600 bg-cyan-50",
      personalized: true,
    });
  }

  const contactsWithoutEmergency = contacts.filter(c =>
    c.relation?.toLowerCase() !== "emergency"
  );

  contactsWithoutEmergency.slice(0, 3).forEach((contact, i) => {
    const messages = [
      `Give ${contact.name} (${contact.relation}) a call today — staying in touch with loved ones is one of the best things you can do for your mood.`,
      `When did you last speak with ${contact.name}? A short call to your ${contact.relation} can brighten both of your days!`,
      `${contact.name} would love to hear from you. Regular chats with family and friends keep the mind and heart healthy.`,
    ];
    tips.push({
      id: `contact-${contact.id}`,
      title: `Call ${contact.name}`,
      content: messages[i % messages.length],
      icon: Phone,
      color: "text-sky-blue-600 bg-sky-blue-50",
      personalized: true,
    });
  });

  if (contacts.length === 0) {
    tips.push({
      id: "contact-empty",
      title: "Stay Connected",
      content: "Add family and friends to your Contacts list so you can call them quickly whenever you want to chat.",
      icon: Phone,
      color: "text-sky-blue-500 bg-sky-blue-50",
      personalized: false,
    });
  }

  return tips;
}

export default function TipsPage() {
  const meds: Medication[] = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("carecompanion_meds_v1") ?? "[]");
    } catch { return []; }
  }, []);

  const contacts: Contact[] = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("carecompanion_contacts_v2") ?? "[]");
    } catch { return []; }
  }, []);

  const allTips = useMemo(() => {
    const personal = buildPersonalizedTips(meds, contacts);
    return [...personal, ...GENERAL_TIPS];
  }, [meds, contacts]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const tip = allTips[currentIndex];
  const Icon = tip.icon;
  const personalCount = allTips.filter(t => t.personalized).length;

  const nextTip = () => setCurrentIndex(prev => (prev + 1) % allTips.length);
  const prevTip = () => setCurrentIndex(prev => (prev - 1 + allTips.length) % allTips.length);

  return (
    <div className="p-6 max-w-md mx-auto min-h-[calc(100dvh-88px)] flex flex-col animate-in fade-in duration-500">
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-primary mb-2">Daily Tips</h1>
        <p className="text-[19px] text-muted-foreground font-medium">
          {personalCount > 0
            ? `${personalCount} tip${personalCount !== 1 ? "s" : ""} personalised just for you.`
            : "Simple ideas for a healthy day."}
        </p>
      </header>

      <div className="flex-1 flex flex-col justify-center pb-12">
        <div className="bg-white rounded-[2rem] p-8 border-2 border-border shadow-md relative">
          <div className={`absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${tip.color}`}>
            <Icon size={40} strokeWidth={2.5} />
          </div>

          {tip.personalized && (
            <div className="absolute top-4 right-4 flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-700 text-[14px] font-bold px-3 py-1 rounded-full">
              <Star size={13} fill="currentColor" />
              For You
            </div>
          )}

          <div className="mt-10 text-center">
            <h2 className="text-3xl font-bold text-primary mb-6">{tip.title}</h2>
            <p className="text-[22px] leading-relaxed text-primary/80 font-medium">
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

          <div className="text-center">
            <span className="text-[20px] font-bold text-muted-foreground">
              {currentIndex + 1} of {allTips.length}
            </span>
            {tip.personalized && (
              <p className="text-[14px] text-amber-600 font-semibold mt-0.5">Personalised</p>
            )}
          </div>

          <button
            onClick={nextTip}
            className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white active:scale-95 transition-all shadow-md"
            aria-label="Next tip"
          >
            <ChevronRight size={36} strokeWidth={3} />
          </button>
        </div>

        {allTips.length > 5 && (
          <div className="flex justify-center gap-1.5 mt-6 flex-wrap px-4">
            {allTips.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                aria-label={`Go to tip ${i + 1}`}
                className={`rounded-full transition-all ${
                  i === currentIndex
                    ? "w-6 h-3 bg-primary"
                    : allTips[i].personalized
                    ? "w-3 h-3 bg-amber-400"
                    : "w-3 h-3 bg-border"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
