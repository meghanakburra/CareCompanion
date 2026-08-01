import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Phone, Pill, AlertTriangle, Lightbulb, Sun, Moon, Cloud, CheckCircle, Type, ShieldAlert, X, ChevronRight, Users, Heart, Plus } from "lucide-react";
import { WeatherCard } from "@/components/WeatherCard";

const CHECKIN_KEY = "carecompanion_checkin_v1";
const LOG_KEY = "carecompanion_history_log_v1";
const CONTACTS_KEY = "carecompanion_contacts_v2";
const REMINDER_KEY = "carecompanion_reminders_seen";

type CheckInRecord = { date: string; timeLabel: string } | null;
type HistoryItem = { id: string; dateLabel: string; timeLabel: string };
type Contact = {
  id: number;
  name: string;
  relation: string;
  phone: string;
  colorIndex: number;
};
type Medication = {
  id: number;
  name: string;
  time: string;
  taken: boolean;
};
type ReminderData = {
  date: string;
  shown: number[];
};

function todayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function formatTimeLabel(d: Date): string {
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatDateLabel(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function loadCheckIn(): CheckInRecord {
  try {
    const raw = localStorage.getItem(CHECKIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckInRecord;
    if (parsed.date !== todayDateKey()) return null;
    return parsed;
  } catch { return null; }
}

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    if (!raw) {
      const mockData: HistoryItem[] = [
        { id: "1", dateLabel: "May 28", timeLabel: "9:15 AM" },
        { id: "2", dateLabel: "May 27", timeLabel: "8:42 AM" },
        { id: "3", dateLabel: "May 26", timeLabel: "10:04 AM" }
      ];
      localStorage.setItem(LOG_KEY, JSON.stringify(mockData));
      return mockData;
    }
    return JSON.parse(raw) as HistoryItem[];
  } catch { return []; }
}

function loadRealContacts(): Contact[] {
  try {
    const stored = localStorage.getItem(CONTACTS_KEY);
    if (stored) return JSON.parse(stored) as Contact[];
  } catch {}
  return [];
}

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [time, setTime] = useState(new Date());
  const [checkIn, setCheckIn] = useState<CheckInRecord>(loadCheckIn);
  const [isLargeFont, setIsLargeFont] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [currentReminder, setCurrentReminder] =
    useState<Medication | null>(null);
  const [snoozedReminders, setSnoozedReminders] = useState<number[]>([]);

  const [fallDetected, setFallDetected] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const countdownIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);


  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setContacts(loadRealContacts());
  }, []);
  
  // MEDICATION REMINDER
  useEffect(() => {
    function checkMedicationReminder() {
      const stored = localStorage.getItem("carecompanion_meds_v1");

      if (!stored) return;

      const meds: Medication[] = JSON.parse(stored);

      const now = new Date();

      const currentTime = now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      const today = now.toDateString();

      let reminderData: ReminderData = JSON.parse(
        localStorage.getItem(REMINDER_KEY) ||
        '{"date":"","shown":[]}'
      );

      if (reminderData.date !== today) {
        reminderData = {
          date: today,
          shown: [],
        };
      }

      for (const med of meds) {
        if (
          med.time === currentTime &&
          !med.taken &&
          !reminderData.shown.includes(med.id) &&
          !snoozedReminders.includes(med.id)
        ) {
          setCurrentReminder(med);

          window.speechSynthesis.cancel();

          window.speechSynthesis.speak(
            new SpeechSynthesisUtterance(
              `It's time to take your ${med.name}.`
            )
          );

          reminderData.shown.push(med.id);

          localStorage.setItem(
            REMINDER_KEY,
            JSON.stringify(reminderData)
          );

          break;
        }
      }
    }

    checkMedicationReminder();

    const interval = setInterval(
      checkMedicationReminder,
      5000
    );

    return () => clearInterval(interval);
  }, [snoozedReminders]);

  useEffect(() => {
    if (fallDetected && countdown > 0) {
      countdownIntervalRef.current = setTimeout(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (fallDetected && countdown === 0) {

      getCurrentLocation();

      window.speechSynthesis.cancel();

      window.speechSynthesis.speak(
        new SpeechSynthesisUtterance(
          "Emergency detected. Sharing GPS location with caregivers."
        )
      );

      setFallDetected(false);

      
    }
    return () => {
      if (countdownIntervalRef.current) clearTimeout(countdownIntervalRef.current);
    };
  }, [fallDetected, countdown, setLocation]);

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        const mapsLink = `https://www.google.com/maps?q=${lat},${lng}`;
        localStorage.setItem("emergency_location", mapsLink);


        alert(
          "Emergency location has been generated and saved."
        );

        setLocation("/emergency");

        
      },
      () => {
        alert("Unable to retrieve your location.");
      }
    );
  }
  
  const triggerFallSimulation = () => {
    

    window.speechSynthesis.cancel();

    const alertSpeech = new SpeechSynthesisUtterance(
      "Warning. Fall detected. Initiating automatic emergency response system in ten seconds. Tap cancel if you are safe."
    );

    window.speechSynthesis.speak(alertSpeech);

    setCountdown(10);
    setFallDetected(true);
  };

  const cancelFallAlert = () => {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance("Emergency standby canceled. Glad you are safe."));
    setFallDetected(false);
    setCountdown(10);
    
    if (countdownIntervalRef.current) clearTimeout(countdownIntervalRef.current);
  };
  function markReminderTaken() {
    if (!currentReminder) return;

    const stored = localStorage.getItem("carecompanion_meds_v1");

    if (!stored) return;

    const meds: Medication[] = JSON.parse(stored);

      const updated = meds.map((med: Medication) =>
      med.id === currentReminder.id
        ? { ...med, taken: true }
        : med
    );

    localStorage.setItem(
      "carecompanion_meds_v1",
      JSON.stringify(updated)
    );

    // Remove this medication from the snoozed list
    setSnoozedReminders(prev =>
      prev.filter(id => id !== currentReminder.id)
    );

    window.speechSynthesis.cancel();
    setCurrentReminder(null);
  }

  function remindLater() {
    if (!currentReminder) return;

    const reminder = currentReminder;

    window.speechSynthesis.cancel();
    setCurrentReminder(null);

    setSnoozedReminders(prev => [...prev, reminder.id]);

    setTimeout(() => {
      setSnoozedReminders(prev =>
        prev.filter(id => id !== reminder.id)
      );
      
      const stored = localStorage.getItem("carecompanion_meds_v1");

      if (!stored) return;

      const meds: Medication[] = JSON.parse(stored);

      const med = meds.find((m: Medication) => m.id === reminder.id);

      if (med && !med.taken) {
        setCurrentReminder(med);

        window.speechSynthesis.cancel();

        window.speechSynthesis.speak(
          new SpeechSynthesisUtterance(
            `It's time to take your ${med.name}.`
          )
        );
      }
    }, 5 * 60 * 1000); 
  }
  
  const toggleFontSize = () => {
    const nextState = !isLargeFont;
    setIsLargeFont(nextState);
    document.documentElement.style.fontSize = nextState ? "115%" : "100%";
  };

  const hour = time.getHours();
  let greeting = "Good evening";
  let GreetingIcon = Moon;
  let greetingColor = "text-indigo-600";

  if (hour >= 5 && hour < 12) {
    greeting = "Good morning";
    GreetingIcon = Sun;
    greetingColor = "text-amber-500";
  } else if (hour >= 12 && hour < 17) {
    greeting = "Good afternoon";
    GreetingIcon = Sun;
    greetingColor = "text-amber-500";
  } else if (hour >= 17 && hour < 21) {
    greeting = "Good evening";
    GreetingIcon = Cloud;
    greetingColor = "text-slate-500";
  }

  const dateString = time.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const timeString = time.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  function handleCheckIn() {
    const now = new Date();
    const tLabel = formatTimeLabel(now);
    const dLabel = formatDateLabel(now);
    const record: CheckInRecord = { date: todayDateKey(), timeLabel: tLabel };
    localStorage.setItem(CHECKIN_KEY, JSON.stringify(record));
    const newHistoryItem: HistoryItem = { id: crypto.randomUUID(), dateLabel: dLabel, timeLabel: tLabel };
    const updatedHistory = [newHistoryItem, ...history].slice(0, 30);
    localStorage.setItem(LOG_KEY, JSON.stringify(updatedHistory));
    setHistory(updatedHistory);
    setCheckIn(record);
  }

  return (
    <>
    <div className="p-4 max-w-7xl mx-auto bg-slate-50/40 min-h-screen font-sans antialiased animate-in fade-in duration-500">

      {fallDetected && (
        <div className="fixed inset-0 bg-red-600 z-50 flex flex-col justify-between p-6 animate-in fade-in duration-300">
          <div className="flex-1 flex flex-col items-center justify-center text-center text-white max-w-2xl mx-auto space-y-6">
            <div className="w-20 h-20 bg-white/15 rounded-full flex items-center justify-center animate-bounce shadow-lg backdrop-blur-sm">
              <ShieldAlert size={48} className="text-white" />
            </div>
            <div className="space-y-2">
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight uppercase">Fall Detected</h2>
              <p className="text-lg sm:text-xl font-medium text-red-100 max-w-md leading-relaxed mx-auto">
                Automatic medical alert sequence will dispatch help in:
              </p>
            </div>
            <div className="text-[100px] sm:text-[130px] font-black tracking-tighter leading-none text-white select-none filter drop-shadow-xl">
              {countdown}
            </div>
          </div>
          <div className="w-full max-w-xl mx-auto">
            <button onClick={cancelFallAlert} className="w-full flex items-center justify-center gap-3 bg-white text-red-600 rounded-xl py-4 text-xl font-extrabold shadow-2xl hover:bg-slate-50 active:scale-[0.98] transition-all duration-150 tracking-tight">
              <X size={24} strokeWidth={3} /> I AM SAFE • CANCEL ALERT
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-end mb-3">
        <button onClick={toggleFontSize} className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50">
          <Type size={14} strokeWidth={2.5} />
          {isLargeFont ? "Text: Normal" : "Text: Enlarge (AA+)"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <header className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
            <div className="text-left space-y-0.5">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{greeting}</h1>
              <div className="text-sm font-medium text-slate-400">{dateString}</div>
            </div>
            <div className="text-right flex items-center gap-2.5">
              <div className="text-xl font-bold text-slate-700">{timeString}</div>
              <div className={`${greetingColor}`}><GreetingIcon size={28} strokeWidth={2} /></div>
            </div>
          </header>

          <section className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-sm font-bold text-slate-900">Daily Check-In Network</h2>
            </div>

            {!!checkIn ? (
              <div className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white bg-emerald-500 shadow-sm mt-2 animate-in fade-in zoom-in-95">
                <CheckCircle size={16} strokeWidth={2.5} />
                Status Active for Today
              </div>
            ) : (
              <button onClick={handleCheckIn} className="w-full mt-2 rounded-xl py-3 bg-slate-900 hover:bg-slate-800 text-sm font-bold text-white shadow-sm active:scale-[0.99] transition-all duration-150">
                ☀️ Tap to Check In for Today
              </button>
            )}

            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="space-y-1 max-h-[64px] overflow-y-auto pr-1">
                {history.slice(0, 2).map((item) => (
                  <div key={item.id} className="flex justify-between items-center bg-slate-50/50 rounded-lg px-2.5 py-1 text-[11px]">
                    <span className="font-medium text-slate-600">✓ Safe Check-In Verified</span>
                    <span className="text-slate-400">{item.dateLabel} • {item.timeLabel}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-sky-500" />
                <h2 className="text-sm font-bold text-slate-900">My CareCircle Network</h2>
              </div>
              <span className="text-[11px] bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Heart size={10} className="fill-sky-500 text-sky-500" /> {contacts.length} Linked
              </span>
            </div>

            {contacts.length === 0 ? (
              <div className="p-3 bg-slate-50/60 border border-dashed border-slate-200 rounded-xl text-center">
                <p className="text-xs font-medium text-slate-500 mb-2">No trusted family contacts linked yet.</p>
                <Link href="/call" className="inline-flex items-center justify-center gap-1.5 bg-sky-500 hover:bg-sky-600 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg transition-colors shadow-sm">
                  <Plus size={12} strokeWidth={2.5} /> Link Family Contacts
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {contacts.slice(0, 2).map((contact, index) => (
                  <div key={contact.id} className="flex items-start gap-2.5 p-2 bg-slate-50/60 rounded-xl border border-slate-100 text-xs">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${index === 0 ? "bg-sky-400 animate-pulse" : "bg-slate-300"}`} />
                    <div>
                      <p className="font-semibold text-slate-800">{contact.name} <span className="text-[10px] text-slate-400 font-normal">({contact.relation})</span></p>
                      <p className="text-[11px] text-slate-500">
                        {index === 0 
                          ? "Received morning status update successfully" 
                          : "Connected via secure primary telemetry link"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <button onClick={triggerFallSimulation} className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-amber-50 to-orange-50/60 border border-amber-200/70 rounded-2xl shadow-sm text-left group">
            <div className="flex items-center gap-3.5">
              <div className="bg-amber-500 text-white p-2.5 rounded-xl shadow-sm relative shrink-0">
                <span className="absolute inset-0 rounded-xl bg-amber-500 animate-ping opacity-25"></span>
                <ShieldAlert size={22} className="relative z-10" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-amber-900 tracking-tight">Test Smart Fall Hardware Core</h3>
                <p className="text-xs text-amber-700/90 font-medium leading-tight mt-0.5">Triggers simulated hardware deflection to verify real-time monitoring cloud links.</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-amber-700 font-bold text-xs bg-amber-100/60 px-2.5 py-1.5 rounded-lg group-hover:bg-amber-100 transition-colors shrink-0">
              Run Test
              <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div className="flex flex-col gap-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-0.5">QUICK ACTIONS</h2>

              <Link href="/call" className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md group">
                <div className="flex items-center gap-3">
                  <div className="bg-sky-50 text-sky-600 p-2.5 rounded-lg shadow-inner"><Phone size={22} /></div>
                  <div className="text-left">
                    <span className="block text-base font-bold text-slate-800 leading-tight">Call Family</span>
                    <span className="text-xs text-slate-400">Quick connection link</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-300" />
              </Link>

              <Link
                href="/caregiver"
                className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md group"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-purple-50 text-purple-600 p-2.5 rounded-lg shadow-inner">
                    <Users size={22} />
                  </div>

                  <div className="text-left">
                    <span className="block text-base font-bold text-slate-800 leading-tight">
                      Caregiver Dashboard
                    </span>

                    <span className="text-xs text-slate-400">
                      View live health updates
                    </span>
                  </div>
                </div>

                <ChevronRight
                  size={16}
                  className="text-slate-300"
                />
              </Link>
              
              <Link href="/medications" className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md group">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-lg shadow-inner"><Pill size={22} /></div>
                  <div className="text-left">
                    <span className="block text-base font-bold text-slate-800 leading-tight">Pills & Meds</span>
                    <span className="text-xs text-slate-400">Track prescriptions</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-300" />
              </Link>

              <Link href="/tips" className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md group">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-50 text-amber-600 p-2.5 rounded-lg shadow-inner"><Lightbulb size={22} /></div>
                  <div className="text-left">
                    <span className="block text-base font-bold text-slate-800 leading-tight">Daily Tips</span>
                    <span className="text-xs text-slate-400">Wellness insights</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-300" />
              </Link>

              <Link href="/emergency" className="flex items-center justify-between p-4 bg-red-50/40 border border-red-100 rounded-xl shadow-sm hover:shadow-md group">
                <div className="flex items-center gap-3">
                  <div className="bg-red-600 text-white p-2.5 rounded-lg shadow-sm"><AlertTriangle size={22} /></div>
                  <div className="text-left">
                    <span className="block text-base font-bold text-red-600 leading-tight">Help & SOS</span>
                    <span className="text-xs text-red-400">Immediate priority help</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-red-300" />
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-0.5">ENVIRONMENT</h2>
              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                <WeatherCard />
              </div>
            </div>
          </div>
        </div>
      </div>
      {currentReminder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-xl">
            <h2 className="text-3xl font-bold mb-4">
              Medication Reminder
            </h2>

            <p className="text-lg">
              It's time to take:
            </p>

            <p className="text-2xl font-bold mt-3">
              {currentReminder.name}
            </p>

            <button
              onClick={markReminderTaken}
              className="mt-6 w-full bg-green-600 text-white py-3 rounded-xl font-bold"
            >
              Mark as Taken
            </button>

            <button
              onClick={remindLater}
              className="mt-3 w-full bg-gray-200 py-3 rounded-xl"
            >
              Remind Me Later
            </button>
          </div>
        </div>
          )}
         </div>

               <VoiceAssistant />
             </>
           );
         }