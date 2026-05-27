import { Phone, Video, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const CONTACTS = [
  { id: 1, name: "Michael", relation: "Son", initial: "M", color: "bg-blue-100 text-blue-700" },
  { id: 2, name: "Sarah", relation: "Daughter", initial: "S", color: "bg-pink-100 text-pink-700" },
  { id: 3, name: "David", relation: "Grandson", initial: "D", color: "bg-emerald-100 text-emerald-700" },
  { id: 4, name: "Dr. Jenkins", relation: "Doctor", initial: "J", color: "bg-purple-100 text-purple-700" },
];

export default function CallPage() {
  return (
    <div className="p-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">Contacts</h1>
        <p className="text-[20px] text-muted-foreground font-medium">
          Tap a button to call someone.
        </p>
      </header>

      <div className="space-y-4">
        {CONTACTS.map(contact => (
          <div 
            key={contact.id} 
            className="bg-white rounded-3xl p-4 border-2 border-border shadow-sm flex items-center gap-4"
          >
            <Avatar className={`w-20 h-20 border-4 border-white shadow-sm ${contact.color}`}>
              <AvatarFallback className="text-3xl font-bold">{contact.initial}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-[26px] font-bold text-primary truncate">{contact.name}</h3>
              <p className="text-[20px] text-muted-foreground font-medium">{contact.relation}</p>
            </div>
            
            <button
              className="shrink-0 w-16 h-16 rounded-2xl bg-emerald-500 text-white flex items-center justify-center active:scale-95 transition-transform shadow-md"
              aria-label={`Call ${contact.name}`}
            >
              <Phone size={32} fill="currentColor" />
            </button>
          </div>
        ))}

        <button className="w-full mt-6 bg-primary/5 border-2 border-dashed border-primary/20 rounded-3xl p-6 flex flex-col items-center justify-center gap-3 text-primary active:scale-95 transition-all">
          <div className="w-16 h-16 rounded-full bg-white border-2 border-primary/20 flex items-center justify-center">
            <User size={32} />
          </div>
          <span className="text-[22px] font-bold">Show All Contacts</span>
        </button>
      </div>
    </div>
  );
}
