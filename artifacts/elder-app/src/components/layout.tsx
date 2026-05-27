import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Phone, Pill, AlertTriangle, Lightbulb } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/call", label: "Call", icon: Phone },
    { href: "/medications", label: "Pills", icon: Pill },
    { href: "/emergency", label: "Help", icon: AlertTriangle, destructive: true },
    { href: "/tips", label: "Tips", icon: Lightbulb },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background">
      <main className="flex-1 pb-24 overflow-y-auto">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-border/60 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex items-stretch justify-around max-w-md mx-auto px-1 h-[88px]">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`
                  flex flex-col items-center justify-center flex-1 space-y-1 transition-all
                  ${isActive 
                    ? item.destructive ? "text-destructive" : "text-primary" 
                    : "text-muted-foreground hover:bg-muted/50"}
                `}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <div className={`
                  p-2 rounded-2xl transition-all duration-300
                  ${isActive && !item.destructive ? "bg-primary/10" : ""}
                  ${isActive && item.destructive ? "bg-destructive/10" : ""}
                `}>
                  <Icon 
                    size={32} 
                    strokeWidth={isActive ? 2.5 : 2} 
                    className={isActive ? "animate-in zoom-in-95 duration-200" : ""}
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
