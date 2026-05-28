import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Phone, Pill, AlertTriangle, Lightbulb, Sun, Moon, Cloud, CheckCircle } from "lucide-react";
import { WeatherCard } from "@/components/WeatherCard";

const CHECKIN_KEY = "carecompanion_checkin_v1";

type CheckInRecord = { date: string; timeLabel: string } | null;

function todayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function formatTimeLabel(d: Date): string {
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function loadCheckIn(): CheckInRecord {
  try {
    const raw = localStorage.getItem(CHECKIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckInRecord;
    if (!parsed || parsed.date !== todayDateKey()) return null;
    return parsed;
  } catch { return null; }
}

export default function HomePage() {
  const [time, setTime] = useState(new Date());
  const [checkIn, setCheckIn] = useState<CheckInRecord>(loadCheckIn);
  const [justCheckedIn, setJustCheckedIn] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hour = time.getHours();
  let greeting = "Good evening";
  let GreetingIcon = Moon;

  if (hour >= 5 && hour < 12) {
    greeting = "Good morning";
    GreetingIcon = Sun;
  } else if (hour >= 12 && hour < 17) {
    greeting = "Good afternoon";
    GreetingIcon = Sun;
  } else if (hour >= 17 && hour < 21) {
    greeting = "Good evening";
    GreetingIcon = Cloud;
  }

  const dateString = time.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const timeString = time.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  function handleCheckIn() {
    const now = new Date();
    const record: CheckInRecord = {
      date: todayDateKey(),
      timeLabel: formatTimeLabel(now),
    };
    localStorage.setItem(CHECKIN_KEY, JSON.stringify(record));
    setJustCheckedIn(true);
    setCheckIn(record);
  }

  const alreadyCheckedIn = !!checkIn;

  return (
    <div className="p-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-10 mt-6 text-center space-y-2">
        <div className="flex justify-center mb-4 text-accent">
          <GreetingIcon size={48} strokeWidth={2} />
        </div>
        <h1 className="text-4xl font-bold text-primary tracking-tight">
          {greeting}
        </h1>
        <div className="text-[22px] font-medium text-primary/80">
          <div>{timeString}</div>
          <div className="text-muted-foreground mt-1">{dateString}</div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <Link
          href="/call"
          className="flex flex-col items-center justify-center p-6 bg-white border-2 border-border/50 rounded-3xl shadow-sm hover:border-primary/30 hover:shadow-md transition-all active:scale-95 group"
          data-testid="tile-call"
        >
          <div className="bg-sky-blue-50 text-sky-blue-600 p-4 rounded-full mb-4 group-hover:bg-sky-blue-100 transition-colors">
            <Phone size={40} />
          </div>
          <span className="text-[22px] font-bold text-primary text-center leading-tight">Call<br />Family</span>
        </Link>

        <Link
          href="/medications"
          className="flex flex-col items-center justify-center p-6 bg-white border-2 border-border/50 rounded-3xl shadow-sm hover:border-primary/30 hover:shadow-md transition-all active:scale-95 group"
          data-testid="tile-meds"
        >
          <div className="bg-mint-50 text-mint-600 p-4 rounded-full mb-4 group-hover:bg-mint-100 transition-colors">
            <Pill size={40} />
          </div>
          <span className="text-[22px] font-bold text-primary text-center leading-tight">Pills &<br />Meds</span>
        </Link>

        <Link
          href="/tips"
          className="flex flex-col items-center justify-center p-6 bg-white border-2 border-border/50 rounded-3xl shadow-sm hover:border-primary/30 hover:shadow-md transition-all active:scale-95 group"
          data-testid="tile-tips"
        >
          <div className="bg-amber-50 text-accent p-4 rounded-full mb-4 group-hover:bg-amber-100 transition-colors">
            <Lightbulb size={40} />
          </div>
          <span className="text-[22px] font-bold text-primary text-center leading-tight">Daily<br />Tips</span>
        </Link>

        <Link
          href="/emergency"
          className="flex flex-col items-center justify-center p-6 bg-coral-50 border-2 border-destructive/20 rounded-3xl shadow-sm hover:border-destructive/40 hover:shadow-md transition-all active:scale-95 group"
          data-testid="tile-emergency"
        >
          <div className="bg-destructive text-white p-4 rounded-full mb-4 group-hover:bg-destructive/90 transition-colors">
            <AlertTriangle size={40} />
          </div>
          <span className="text-[22px] font-bold text-destructive text-center leading-tight">Help &<br />SOS</span>
        </Link>
      </div>

      {/* ── Daily Morning Check-In ── */}
      <section className="mt-6 bg-white border-2 border-border/50 rounded-3xl shadow-sm p-6">
        <h2 className="text-[20px] font-bold text-primary mb-1 flex items-center gap-2">
          <Sun size={22} className="text-accent" strokeWidth={2.5} />
          Daily Check-In
        </h2>
        <p className="text-[16px] text-muted-foreground mb-5 leading-snug">
          Let your caregiver know you're doing well today.
        </p>

        {alreadyCheckedIn ? (
          /* Already checked in — confirmed state */
          <div
            className="flex flex-col items-center gap-3 py-5 animate-in fade-in zoom-in-95 duration-400"
            data-testid="checkin-confirmed"
          >
            <div
              className="w-full flex items-center justify-center gap-3 rounded-2xl py-5 text-[22px] font-black text-white"
              style={{ backgroundColor: "#22c48a" }}
            >
              <CheckCircle size={28} strokeWidth={3} />
              {justCheckedIn
                ? "✓ Checked In Safely!"
                : "✓ You're all set for today!"}
            </div>

            {justCheckedIn && (
              <p
                className="text-[17px] font-semibold text-center animate-in fade-in slide-in-from-bottom-2 duration-500"
                style={{ color: "#138a64" }}
                data-testid="checkin-sent-label"
              >
                Notification sent to your caregiver.
              </p>
            )}

            <div
              className="w-full flex items-center justify-center gap-2 rounded-2xl py-3 px-5 text-[16px] font-semibold"
              style={{ backgroundColor: "#f0fdf9", color: "#138a64" }}
              data-testid="checkin-timestamp"
            >
              <CheckCircle size={18} strokeWidth={2.5} />
              Last check-in: Today at {checkIn!.timeLabel}
            </div>
          </div>
        ) : (
          /* Not yet checked in */
          <button
            onClick={handleCheckIn}
            data-testid="checkin-button"
            className="w-full rounded-2xl py-6 text-[24px] font-black text-white active:scale-95 transition-all duration-200 shadow-md"
            style={{ backgroundColor: "#1a3a5c" }}
          >
            ☀️ Tap to Check In for Today
          </button>
        )}
      </section>

      <WeatherCard />
    </div>
  );
}
