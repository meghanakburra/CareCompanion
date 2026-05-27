import { useState } from "react";
import { AlertTriangle, Phone, Stethoscope, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function EmergencyPage() {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="p-6 max-w-md mx-auto min-h-[calc(100dvh-88px)] flex flex-col animate-in fade-in duration-300">
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-destructive mb-2">Need Help?</h1>
        <p className="text-[22px] text-muted-foreground font-medium">
          Tap a button below to get help immediately.
        </p>
      </header>

      <div className="flex-1 flex flex-col justify-center gap-8">
        <button 
          onClick={() => setShowConfirm(true)}
          className="mx-auto w-64 h-64 rounded-full bg-destructive shadow-[0_8px_30px_rgba(225,29,72,0.3)] border-8 border-destructive-foreground flex flex-col items-center justify-center text-white active:scale-95 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-destructive focus-visible:ring-offset-4"
          data-testid="btn-sos-main"
        >
          <AlertTriangle size={80} strokeWidth={2.5} className="mb-2" />
          <span className="text-[40px] font-black tracking-widest">SOS</span>
          <span className="text-[20px] font-bold opacity-90 mt-1">Call 911</span>
        </button>

        <div className="space-y-4 mt-8">
          <button className="w-full bg-white border-2 border-primary/20 rounded-3xl p-6 flex items-center gap-6 shadow-sm active:scale-95 transition-all">
            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <Stethoscope size={32} />
            </div>
            <div className="text-left flex-1">
              <h3 className="text-[28px] font-bold text-primary">Call Doctor</h3>
              <p className="text-[20px] text-muted-foreground font-medium">Dr. Sarah Jenkins</p>
            </div>
          </button>

          <button className="w-full bg-white border-2 border-primary/20 rounded-3xl p-6 flex items-center gap-6 shadow-sm active:scale-95 transition-all">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <HeartPulse size={32} />
            </div>
            <div className="text-left flex-1">
              <h3 className="text-[28px] font-bold text-primary">Call Son</h3>
              <p className="text-[20px] text-muted-foreground font-medium">Michael</p>
            </div>
          </button>
        </div>
      </div>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="sm:max-w-md rounded-[2rem] p-8 bg-destructive border-none text-white">
          <DialogHeader>
            <div className="mx-auto w-24 h-24 bg-white text-destructive rounded-full flex items-center justify-center mb-6">
              <AlertTriangle size={48} strokeWidth={3} />
            </div>
            <DialogTitle className="text-4xl text-center text-white font-black mb-4">Call 911?</DialogTitle>
            <DialogDescription className="text-[24px] text-center text-white/90 font-medium leading-snug">
              This will call emergency services immediately. Are you sure?
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 mt-8">
            <Button 
              size="lg" 
              className="h-[80px] text-[28px] font-bold rounded-2xl bg-white text-destructive hover:bg-gray-100"
              onClick={() => {
                setShowConfirm(false);
                // In a real app, this would trigger a phone call
              }}
            >
              Yes, Call 911
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-[80px] text-[24px] font-bold rounded-2xl bg-transparent border-white text-white hover:bg-white/10 hover:text-white"
              onClick={() => setShowConfirm(false)}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
