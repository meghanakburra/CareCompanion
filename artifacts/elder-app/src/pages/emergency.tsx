import { useState } from "react";
import { AlertTriangle, Phone, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-pink-100 text-pink-700",
  "bg-emerald-100 text-emerald-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-teal-100 text-teal-700",
];

type Contact = {
  id: number;
  name: string;
  relation: string;
  phone: string;
  colorIndex: number;
};

function loadContacts(): Contact[] {
  try {
    const stored = localStorage.getItem("carecompanion_contacts_v2");
    if (stored) return JSON.parse(stored) as Contact[];
  } catch {}
  return [];
}

function saveContacts(contacts: Contact[]) {
  try {
    localStorage.setItem("carecompanion_contacts_v2", JSON.stringify(contacts));
  } catch {}
}

export default function EmergencyPage() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>(loadContacts);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  function handleSave() {
    if (!name.trim()) { setError("Please enter a name."); return; }
    if (!relation.trim()) { setError("Please enter a relationship."); return; }
    if (!phone.trim()) { setError("Please enter a phone number."); return; }

    const newContact: Contact = {
      id: Date.now(),
      name: name.trim(),
      relation: relation.trim(),
      phone: phone.trim(),
      colorIndex: contacts.length % AVATAR_COLORS.length,
    };

    const updated = [...contacts, newContact];
    setContacts(updated);
    saveContacts(updated);
    setName("");
    setRelation("");
    setPhone("");
    setError("");
    setShowForm(false);
  }

  function handleCancel() {
    setName("");
    setRelation("");
    setPhone("");
    setError("");
    setShowForm(false);
  }

  return (
    <div className="p-6 max-w-md mx-auto min-h-[calc(100dvh-88px)] flex flex-col animate-in fade-in duration-300">
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-destructive mb-2">Need Help?</h1>
        <p className="text-[22px] text-muted-foreground font-medium">
          Tap a button below to get help immediately.
        </p>
      </header>

      {/* SOS Button */}
      <div className="flex justify-center mb-10">
        <button
          onClick={() => setShowConfirm(true)}
          className="w-64 h-64 rounded-full bg-destructive shadow-[0_8px_30px_rgba(225,29,72,0.3)] border-8 border-destructive-foreground flex flex-col items-center justify-center text-white active:scale-95 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-destructive focus-visible:ring-offset-4"
          data-testid="btn-sos-main"
        >
          <AlertTriangle size={80} strokeWidth={2.5} className="mb-2" />
          <span className="text-[40px] font-black tracking-widest">SOS</span>
          <span className="text-[20px] font-bold opacity-90 mt-1">Call 911</span>
        </button>
      </div>

      {/* Emergency Contacts */}
      <div className="flex-1">
        <h2 className="text-[24px] font-bold text-primary mb-4">Emergency Contacts</h2>

        {contacts.length === 0 ? (
          <div
            data-testid="text-empty-emergency"
            className="text-center py-10 px-4"
          >
            <p className="text-[20px] font-semibold text-muted-foreground leading-relaxed mb-6">
              No emergency contacts listed yet.
              <br />
              Add one below to quickly reach your primary caregiver!
            </p>
            <button
              data-testid="button-add-emergency-contact"
              onClick={() => setShowForm(true)}
              className="w-full flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-3xl py-5 px-6 text-[22px] font-bold active:scale-95 transition-transform shadow-md"
            >
              <Plus size={28} strokeWidth={2.5} />
              Add Emergency Contact
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {contacts.map(contact => (
              <a
                key={contact.id}
                href={`tel:${contact.phone}`}
                data-testid={`button-emergency-call-${contact.id}`}
                className="w-full bg-white border-2 border-primary/20 rounded-3xl p-5 flex items-center gap-5 shadow-sm active:scale-95 transition-all no-underline"
              >
                <div className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 text-2xl font-bold ${AVATAR_COLORS[contact.colorIndex % AVATAR_COLORS.length]}`}>
                  {contact.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <h3 className="text-[26px] font-bold text-primary truncate">{contact.name}</h3>
                  <p className="text-[20px] text-muted-foreground font-medium">{contact.relation}</p>
                </div>
                <div className="shrink-0 w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md">
                  <Phone size={28} fill="currentColor" />
                </div>
              </a>
            ))}

            <button
              data-testid="button-add-more-emergency"
              onClick={() => setShowForm(true)}
              className="w-full mt-2 flex items-center justify-center gap-3 border-2 border-dashed border-primary/30 rounded-3xl py-5 px-6 text-[20px] font-bold text-primary active:scale-95 transition-transform"
            >
              <Plus size={24} strokeWidth={2.5} />
              Add Another Contact
            </button>
          </div>
        )}
      </div>

      {/* Add Contact Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-background rounded-t-3xl p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom-8 duration-300">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[28px] font-bold text-primary">Emergency Contact</h2>
              <button
                data-testid="button-close-emergency-form"
                onClick={handleCancel}
                className="w-12 h-12 rounded-full bg-muted flex items-center justify-center active:scale-95 transition-transform"
                aria-label="Close"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="emergency-name" className="block text-[20px] font-bold text-foreground mb-2">
                  Name
                </label>
                <input
                  id="emergency-name"
                  data-testid="input-emergency-name"
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Mary"
                  className="w-full text-[22px] font-medium border-2 border-border rounded-2xl px-5 py-4 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label htmlFor="emergency-relation" className="block text-[20px] font-bold text-foreground mb-2">
                  Relationship
                </label>
                <input
                  id="emergency-relation"
                  data-testid="input-emergency-relation"
                  type="text"
                  value={relation}
                  onChange={e => setRelation(e.target.value)}
                  placeholder="e.g. Daughter"
                  className="w-full text-[22px] font-medium border-2 border-border rounded-2xl px-5 py-4 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label htmlFor="emergency-phone" className="block text-[20px] font-bold text-foreground mb-2">
                  Phone Number
                </label>
                <input
                  id="emergency-phone"
                  data-testid="input-emergency-phone"
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="e.g. 555-123-4567"
                  className="w-full text-[22px] font-medium border-2 border-border rounded-2xl px-5 py-4 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {error && (
                <p data-testid="text-emergency-form-error" className="text-[18px] font-semibold text-destructive">
                  {error}
                </p>
              )}

              <button
                data-testid="button-save-emergency-contact"
                onClick={handleSave}
                className="w-full bg-primary text-primary-foreground rounded-2xl py-5 text-[24px] font-bold active:scale-95 transition-transform shadow-md mt-2"
              >
                Save Contact
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 911 Confirm Dialog */}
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
              onClick={() => setShowConfirm(false)}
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
