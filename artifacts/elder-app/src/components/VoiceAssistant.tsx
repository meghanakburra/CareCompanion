import { Mic } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export default function VoiceAssistant() {
  const [, setLocation] = useLocation();
  const [listening, setListening] = useState(false);

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Your browser doesn't support voice recognition.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);

    recognition.start();

    recognition.onresult = (event: any) => {
      const command = event.results[0][0].transcript.toLowerCase();

      console.log("You said:", command);

      handleCommand(command);
    };

    recognition.onend = () => {
      setListening(false);
    };
  }

  function callSavedContact(command: string) {
    const stored = localStorage.getItem("carecompanion_contacts_v2");

    if (!stored) return false;

    const contacts = JSON.parse(stored);

    const contact = contacts.find((c: any) => {
      const fullName = (c.name || "").toLowerCase();
      const firstName = fullName.split(" ")[0];
      const relation = (c.relation || "").toLowerCase();

      return (
        command.includes(fullName) ||
        command.includes(firstName) ||
        command.includes(relation)
      );
    });

    if (!contact) return false;

    window.location.href = `tel:${contact.phone}`;
    return true;
  }

  function handleCommand(command: string) {
    if (command.includes("home")) {
      setLocation("/");
      return;
    }

    if (command.includes("weather")) {
      setLocation("/");
      return;
    }

    if (command.includes("medication") || command.includes("medicine")) {
      setLocation("/medications");
      return;
    }

    if (command.includes("help") || command.includes("emergency")) {
      setLocation("/emergency");
      return;
    }

    if (command.includes("tips")) {
      setLocation("/tips");
      return;
    }

    if (
      command.includes("call") ||
      command.includes("dial") ||
      command.includes("phone")
    ) {
      if (callSavedContact(command)) {
        return;
      }

      setLocation("/call");
      return;
    }

    alert("Sorry, I didn't understand.");
  }

  return (
    <button
      onClick={startListening}
      className={`fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full shadow-xl flex items-center justify-center transition-all ${
        listening ? "bg-red-600 animate-pulse" : "bg-blue-600 hover:scale-110"
      } text-white`}
    >
      <Mic size={30} />
    </button>
  );
}
