import { useState, useEffect } from "react";
import { Phone, Plus, X, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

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

export default function CallPage() {
  const [contacts, setContacts] = useState<Contact[]>(loadContacts);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    saveContacts(contacts);
  }, [contacts]);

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

    setContacts(prev => [...prev, newContact]);
    handleCancel();
  }

  function handleCancel() {
    setName("");
    setRelation("");
    setPhone("");
    setError("");
    setShowForm(false);
  }

  function handleDelete(id: number) {
    setContacts(prev => prev.filter(c => c.id !== id));
  }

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

      {/* Add Contact Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-background rounded-t-[2rem] p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom-6 duration-250">
            <div className="flex items-center justify-between mb-7">
              <h2 className="text-[28px] font-bold text-primary">New Contact</h2>
              <button
                data-testid="button-close-form"
                onClick={handleCancel}
                className="w-11 h-11 rounded-full bg-muted flex items-center justify-center active:scale-90 transition-transform"
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-[19px] font-bold text-foreground mb-2">
                  Name
                </label>
                <input
                  id="contact-name"
                  data-testid="input-contact-name"
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Mary"
                  className="w-full text-[21px] font-medium border-2 border-border rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:bg-white transition-all"
                />
              </div>

              <div>
                <label htmlFor="contact-relation" className="block text-[19px] font-bold text-foreground mb-2">
                  Relationship
                </label>
                <input
                  id="contact-relation"
                  data-testid="input-contact-relation"
                  type="text"
                  value={relation}
                  onChange={e => setRelation(e.target.value)}
                  placeholder="e.g. Daughter"
                  className="w-full text-[21px] font-medium border-2 border-border rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:bg-white transition-all"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-[19px] font-bold text-foreground mb-2">
                  Phone Number
                </label>
                <input
                  id="contact-phone"
                  data-testid="input-contact-phone"
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="e.g. 555-123-4567"
                  className="w-full text-[21px] font-medium border-2 border-border rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:bg-white transition-all"
                />
              </div>

              {error && (
                <p data-testid="text-form-error" className="text-[18px] font-semibold text-destructive px-1">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  data-testid="button-cancel-contact"
                  onClick={handleCancel}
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

      {/* Empty State */}
      {contacts.length === 0 && (
        <div
          data-testid="text-empty-contacts"
          className="flex flex-col items-center justify-center text-center py-20 px-4"
        >
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <Phone size={44} className="text-primary/50" />
          </div>
          <p className="text-[22px] font-semibold text-muted-foreground leading-relaxed">
            No contacts added yet.
            <br />
            Tap the button above to add your first contact!
          </p>
        </div>
      )}

      {/* Contacts List */}
      <div className="space-y-3">
        {contacts.map(contact => (
          <div
            key={contact.id}
            data-testid={`card-contact-${contact.id}`}
            className="bg-gradient-to-br from-white to-muted/20 rounded-3xl p-4 border-2 border-border/60 shadow-sm flex items-center gap-4 transition-all duration-200"
          >
            <Avatar className={`w-[72px] h-[72px] border-4 border-white shadow-sm shrink-0 ${AVATAR_COLORS[contact.colorIndex % AVATAR_COLORS.length]}`}>
              <AvatarFallback className="text-3xl font-bold">
                {contact.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <h3 className="text-[24px] font-bold text-primary truncate">{contact.name}</h3>
              <p className="text-[19px] text-muted-foreground font-medium">{contact.relation}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleDelete(contact.id)}
                data-testid={`button-delete-contact-${contact.id}`}
                aria-label={`Delete ${contact.name}`}
                className="w-11 h-11 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 active:scale-90 transition-all"
              >
                <Trash2 size={20} />
              </button>

              <a
                href={`tel:${contact.phone}`}
                data-testid={`button-call-${contact.id}`}
                className="w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center active:scale-95 transition-transform shadow-md"
                aria-label={`Call ${contact.name}`}
              >
                <Phone size={28} fill="currentColor" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
