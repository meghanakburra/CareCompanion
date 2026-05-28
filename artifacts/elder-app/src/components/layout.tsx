import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Phone, Pill, AlertTriangle, Lightbulb, ChevronLeft, Volume2, VolumeX } from "lucide-react";
import { useVoiceGuide } from "@/lib/voice-guide";

const PAGE_META: Record<string, { title: string }> = {
  "/call":        { title: "Contacts" },
  "/medications": { title: "My Medications" },
  "/emergency":   { title: "Need Help?" },
  "/tips":        { title: "Daily Tips" },
};

export function Layout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const isHome = location === "/";
  const meta = PAGE_META[location];
  const { voiceEnabled, toggleVoice } = useVoiceGuide();

  const navItems = [
    { href: "/",            label: "Home",  icon: Home },
    { href: "/call",        label: "Call",  icon: Phone },
    { href: "/medications", label: "Pills", icon: Pill },
    { href: "/emergency",   label: "Help",  icon: AlertTriangle, destructive: true },
    { href: "/tips",        label: "Tips",  icon: Lightbulb },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background">
      {/* Top Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-b border-border/50 shadow-sm">
        <div className="flex items-center max-w-md mx-auto h-[60px] px-4 gap-3">
          {!isHome ? (
            <button
              onClick={() => setLocation("/")}
              data-testid="button-back"
              aria-label="Back to Home"
              className="w-10 h-10 rounded-full flex items-center justify-center text-primary hover:bg-primary/10 active:scale-90 transition-all shrink-0"
            >
              <ChevronLeft size={28} strokeWidth={2.5} />
            </button>
          ) : (
            <div className="w-10 shrink-0" />
          )}

          <div className="flex-1 flex items-center justify-center">
            {isHome ? (
              <span className="text-[20px] font-black text-primary tracking-tight">CareCompanion</span>
            ) : (
              <span className="text-[20px] font-bold text-primary">{meta?.title ?? ""}</span>
            )}
          </div>

          {/* Voice Guide toggle */}
          <button
            onClick={toggleVoice}
            aria-label={voiceEnabled ? "Turn Voice Guide off" : "Turn Voice Guide on"}
            title={voiceEnabled ? "Voice Guide: ON" : "Voice Guide: OFF"}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-90 ${
              voiceEnabled
                ? "bg-primary text-white shadow-md"
                : "text-muted-foreground hover:bg-muted/60"
            }`}
          >
            {voiceEnabled ? <Volume2 size={22} strokeWidth={2.5} /> : <VolumeX size={22} strokeWidth={2} />}
          </button>
        </div>
      </header>

      <main className="flex-1 pt-[60px] pb-24 overflow-y-auto">
        {children}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-border/60 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="flex items-stretch justify-around max-w-md mx-auto px-1 h-[88px]">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex flex-col items-center justify-center flex-1 space-y-1 transition-all duration-200
                  ${isActive
                    ? item.destructive ? "text-destructive" : "text-primary"
                    : "text-muted-foreground hover:bg-muted/50"}
                `}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <div className={`
                  p-2 rounded-2xl transition-all duration-200
                  ${isActive && !item.destructive ? "bg-primary/10" : ""}
                  ${isActive && item.destructive ? "bg-destructive/10" : ""}
                `}>
                  <Icon
                    size={32}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                </div>
                <span className={`text-[16px] leading-none ${isActive ? "font-bold" : "font-medium"}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
