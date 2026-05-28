import { createContext, useContext, useState, useCallback, ReactNode } from "react";

type VoiceGuideCtx = {
  voiceEnabled: boolean;
  toggleVoice: () => void;
  speak: (text: string) => void;
};

const VoiceGuideContext = createContext<VoiceGuideCtx>({
  voiceEnabled: false,
  toggleVoice: () => {},
  speak: () => {},
});

function supported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function VoiceGuideProvider({ children }: { children: ReactNode }) {
  const [voiceEnabled, setVoiceEnabled] = useState(() => {
    try { return localStorage.getItem("carecompanion_voice") === "1"; } catch { return false; }
  });

  const speak = useCallback((text: string) => {
    if (!supported()) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate  = 0.92;
    utt.pitch = 1.05;
    utt.volume = 1;
    window.speechSynthesis.speak(utt);
  }, []);

  const toggleVoice = useCallback(() => {
    setVoiceEnabled(prev => {
      const next = !prev;
      try { localStorage.setItem("carecompanion_voice", next ? "1" : "0"); } catch {}
      if (!next && supported()) window.speechSynthesis.cancel();
      if (next) {
        setTimeout(() => {
          if (!supported()) return;
          window.speechSynthesis.cancel();
          const utt = new SpeechSynthesisUtterance("Voice Guide is now on. Tap any contact or medication to hear it read aloud.");
          utt.rate = 0.92; utt.pitch = 1.05; utt.volume = 1;
          window.speechSynthesis.speak(utt);
        }, 120);
      }
      return next;
    });
  }, []);

  return (
    <VoiceGuideContext.Provider value={{ voiceEnabled, toggleVoice, speak }}>
      {children}
    </VoiceGuideContext.Provider>
  );
}

export function useVoiceGuide() {
  return useContext(VoiceGuideContext);
}
