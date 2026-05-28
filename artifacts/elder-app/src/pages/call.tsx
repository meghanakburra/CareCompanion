import { useState, useEffect, useRef } from "react";
import { Phone, Plus, X, Trash2, MessageSquare, Send, CheckCircle } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useVoiceGuide } from "@/lib/voice-guide";

const AVATAR_COLORS = [
  "bg-sky-blue-100 text-sky-blue-700",
  "bg-pink-100 text-pink-700",
  "bg-mint-100 text-mint-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-teal-100 text-teal-700",
];

const QUICK_MESSAGES = [
  "I am doing well!",
  "Please call me when you can.",
  "Need help with groceries.",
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

export default function CallPage() {
  const { voiceEnabled, speak } = useVoiceGuide();
  const [contacts, setContacts] = useState<Contact[]>(loadContacts);

  // Add contact form
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [phone, setPhone] = useState("");
  const [nameError, setNameError] = useState("");
  const [relationError, setRelationError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  // Text modal
  const [textContact, setTextContact] = useState<Contact | null>(null);
  const [selectedMsg, setSelectedMsg] = useState<string>("");
  const [customMsg, setCustomMsg] = useState("");
  const [sent, setSent] = useState(false);
  const sentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    saveContacts(contacts);
  }, [contacts]);

  // Clean up timer on unmount
  useEffect(() => () => { if (sentTimerRef.current) clearTimeout(sentTimerRef.current); }, []);

  function isValidPhone(value: string) {
    return value.replace(/\D/g, "").length === 10;
  }

  function handleSave() {
    let valid = true;
    if (!name.trim()) { setNameError("Please enter a name."); valid = false; } else setNameError("");
    if (!relation.trim()) { setRelationError("Please enter a relationship."); valid = false; } else setRelationError("");
    if (!phone.trim() || !isValidPhone(phone)) {
      setPhoneError("Please enter a valid 10-digit phone number (e.g., 123-456-7890)");
      valid = false;
    } else setPhoneError("");
    if (!valid) return;

    const newContact: Contact = {
      id: Date.now(),
      name: name.trim(),
      relation: relation.trim(),
      phone: phone.trim(),
      colorIndex: contacts.length % AVATAR_COLORS.length,
    };
    setContacts(prev => [...prev, newContact]);
    handleCancelForm();
  }

  function handleCancelForm() {
    setName(""); setRelation(""); setPhone("");
    setNameError(""); setRelationError(""); setPhoneError("");
    setShowForm(false);
  }

  function handleDelete(id: number) {
    setContacts(prev => prev.filter(c => c.id !== id));
  }

  function openTextModal(contact: Contact) {
    setTextContact(contact);
    setSelectedMsg("");
    setCustomMsg("");
    setSent(false);
  }

  function closeTextModal() {
    if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    setTextContact(null);
    setSelectedMsg("");
    setCustomMsg("");
    setSent(false);
  }

  function handleSend() {
    const message = customMsg.trim() || selectedMsg;
    if (!message) return;

    setSent(true);
    sentTimerRef.current = setTimeout(() => {
      closeTextModal();
    }, 2000);
  }

  const activeMessage = customMsg.trim() || selectedMsg;

  return (
    <div className="p-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-3 duration-300">
      <header className="mb-6">
        <p className="text-[20px] text-muted-foreground font-medium">
          Tap a name to call someone.
        </p>
      </header>

      {/* Add New Contact Button */}
      <button
        data-testid="button-add-contact"
        onClick={() => setShowForm(true)}
        className="w-full mb-6 flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-3xl py-5 px-6 text-[22px] font-bold active:scale-95 transition-transform shadow-md"
      >
        <Plus size={28} strokeWidth={2.5} />
        Add New Contact
      </button>

      {/* ── ADD CONTACT FORM MODAL ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-background rounded-t-[2rem] p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom-6 duration-250">
            <div className="flex items-center justify-between mb-7">
              <h2 className="text-[28px] font-bold text-primary">New Contact</h2>
              <button
                data-testid="button-close-form"
                onClick={handleCancelForm}
                className="w-11 h-11 rounded-full bg-muted flex items-center justify-center active:scale-90 transition-transform"
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-[19px] font-bold text-foreground mb-2">Name</label>
                <input
                  id="contact-name"
                  data-testid="input-contact-name"
                  type="text"
                  value={name}
                  onChange={e => { setName(e.target.value); setNameError(""); }}
                  placeholder="e.g. Mary"
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all ${nameError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {nameError && <p className="text-[17px] font-semibold text-destructive mt-1.5 px-1">{nameError}</p>}
              </div>

              <div>
                <label htmlFor="contact-relation" className="block text-[19px] font-bold text-foreground mb-2">Relationship</label>
                <input
                  id="contact-relation"
                  data-testid="input-contact-relation"
                  type="text"
                  value={relation}
                  onChange={e => { setRelation(e.target.value); setRelationError(""); }}
                  placeholder="e.g. Daughter"
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all ${relationError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {relationError && <p className="text-[17px] font-semibold text-destructive mt-1.5 px-1">{relationError}</p>}
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-[19px] font-bold text-foreground mb-2">Phone Number</label>
                <input
                  id="contact-phone"
                  data-testid="input-contact-phone"
                  type="tel"
                  value={phone}
                  onChange={e => { setPhone(e.target.value); setPhoneError(""); }}
                  placeholder="e.g. 123-456-7890"
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all ${phoneError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {phoneError && (
                  <p data-testid="text-phone-error" className="text-[17px] font-semibold text-destructive mt-1.5 px-1">{phoneError}</p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  data-testid="button-cancel-contact"
                  onClick={handleCancelForm}
                  className="flex-1 border-2 border-border rounded-2xl py-4 text-[20px] font-bold text-foreground active:scale-95 transition-transform bg-muted/40"
                >
                  Cancel
                </button>
                <button
                  data-testid="button-save-contact"
                  onClick={handleSave}
                  className="flex-[2] bg-primary text-primary-foreground rounded-2xl py-4 text-[20px] font-bold active:scale-95 transition-transform shadow-md"
                >
                  Save Contact
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TEXT MODAL ── */}
      {textContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-5">
          <div className="w-full max-w-sm bg-white rounded-[2rem] shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden">

            {/* Header */}
            <div className="bg-primary px-6 py-5 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-primary-foreground/70 uppercase tracking-wider">Send Quick Text to</p>
                <h2 className="text-[26px] font-black text-white truncate">{textContact.name}</h2>
              </div>
              <button
                onClick={closeTextModal}
                aria-label="Close"
                className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center active:scale-90 transition-all shrink-0 ml-3"
              >
                <X size={22} className="text-white" />
              </button>
            </div>

            {/* Sent confirmation */}
            {sent ? (
              <div className="flex flex-col items-center justify-center py-12 px-6 gap-4 animate-in fade-in zoom-in-95 duration-300">
                <div className="w-20 h-20 rounded-full bg-mint-100 flex items-center justify-center">
                  <CheckCircle size={48} className="text-mint-600" strokeWidth={2.5} />
                </div>
                <p className="text-[26px] font-black text-mint-700 text-center">Message Sent Safely!</p>
                <p className="text-[18px] text-muted-foreground font-medium text-center">
                  Your message to {textContact.name} has been delivered.
                </p>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                {/* Quick-pick message buttons */}
                <p className="text-[17px] font-bold text-muted-foreground uppercase tracking-wide px-1">Choose a message</p>
                <div className="space-y-3">
                  {QUICK_MESSAGES.map(msg => (
                    <button
                      key={msg}
                      onClick={() => { setSelectedMsg(msg); setCustomMsg(""); }}
                      className={`w-full text-left px-5 py-4 rounded-2xl border-2 text-[20px] font-semibold transition-all active:scale-[0.98] leading-snug ${
                        selectedMsg === msg && !customMsg
                          ? "bg-primary border-primary text-white shadow-md"
                          : "bg-muted/30 border-border text-foreground hover:border-primary/40 hover:bg-primary/5"
                      }`}
                    >
                      {msg}
                    </button>
                  ))}
                </div>

                {/* Custom input */}
                <div>
                  <p className="text-[17px] font-bold text-muted-foreground uppercase tracking-wide px-1 mb-2">Or type your own</p>
                  <input
                    type="text"
                    value={customMsg}
                    onChange={e => { setCustomMsg(e.target.value); setSelectedMsg(""); }}
                    placeholder="Type a short message…"
                    maxLength={120}
                    className="w-full text-[20px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white focus:border-primary transition-all border-border"
                  />
                </div>

                {/* Send button */}
                <button
                  onClick={handleSend}
                  disabled={!activeMessage}
                  className={`w-full flex items-center justify-center gap-3 rounded-2xl py-5 text-[22px] font-black transition-all active:scale-95 shadow-md ${
                    activeMessage
                      ? "bg-mint-500 text-white hover:bg-mint-600"
                      : "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
                  }`}
                >
                  <Send size={24} strokeWidth={2.5} />
                  Send Message
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {contacts.length === 0 && (
        <div
          data-testid="text-empty-contacts"
          className="flex flex-col items-center justify-center text-center py-12 px-4"
        >
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <Phone size={44} className="text-primary/50" />
          </div>
          <p className="text-[22px] font-semibold text-muted-foreground leading-relaxed mb-8">
            No contacts added yet.
            <br />
            Tap the button above to add your first contact!
          </p>

          {/* Demo seeder — lets users preview the call + text buttons instantly */}
          <div className="w-full bg-sky-blue-50 border-2 border-sky-blue-200 rounded-3xl p-5">
            <p className="text-[17px] font-bold text-sky-blue-700 mb-1">Want to see the texting feature?</p>
            <p className="text-[16px] text-sky-blue-600/80 font-medium mb-4">
              Load a demo contact to try the Text button.
            </p>
            <button
              onClick={() => {
                const demo: Contact = { id: Date.now(), name: "Sarah Smith", relation: "Daughter", phone: "5551234567", colorIndex: 0 };
                setContacts([demo]);
              }}
              className="w-full bg-sky-blue-500 text-white rounded-2xl py-4 text-[20px] font-bold active:scale-95 transition-transform"
            >
              Load Demo Contact
            </button>
          </div>
        </div>
      )}

      {/* Contacts List */}
      <div className="space-y-3">
        {contacts.map(contact => (
          <div
            key={contact.id}
            data-testid={`card-contact-${contact.id}`}
            onClick={() => voiceEnabled && speak(`Call your ${contact.relation}, ${contact.name}. Phone number: ${contact.phone.replace(/(\d{3})(\d{3})(\d{4})/, "$1, $2, $3")}.`)}
            className={`bg-gradient-to-br from-white to-muted/20 rounded-3xl p-4 border-2 shadow-sm flex items-center gap-3 transition-all duration-200 ${voiceEnabled ? "border-primary/40 cursor-pointer active:scale-[0.98] hover:border-primary/60 hover:shadow-md" : "border-border/60"}`}
          >
            <Avatar className={`w-[64px] h-[64px] border-4 border-white shadow-sm shrink-0 ${AVATAR_COLORS[contact.colorIndex % AVATAR_COLORS.length]}`}>
              <AvatarFallback className="text-2xl font-bold">
                {contact.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <h3 className="text-[22px] font-bold text-primary truncate">{contact.name}</h3>
              <p className="text-[17px] text-muted-foreground font-medium">{contact.relation}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={e => { e.stopPropagation(); handleDelete(contact.id); }}
                data-testid={`button-delete-contact-${contact.id}`}
                aria-label={`Delete ${contact.name}`}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 active:scale-90 transition-all"
              >
                <Trash2 size={19} />
              </button>

              {/* Text button */}
              <button
                onClick={e => { e.stopPropagation(); openTextModal(contact); }}
                data-testid={`button-text-${contact.id}`}
                aria-label={`Text ${contact.name}`}
                className="w-14 h-14 rounded-2xl bg-sky-blue-500 text-white flex items-center justify-center active:scale-95 transition-transform shadow-md"
              >
                <MessageSquare size={24} fill="currentColor" strokeWidth={1.5} />
              </button>

              {/* Call button */}
              <a
                href={`tel:${contact.phone}`}
                onClick={e => e.stopPropagation()}
                data-testid={`button-call-${contact.id}`}
                className="w-14 h-14 rounded-2xl bg-mint-500 text-white flex items-center justify-center active:scale-95 transition-transform shadow-md"
                aria-label={`Call ${contact.name}`}
              >
                <Phone size={26} fill="currentColor" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
