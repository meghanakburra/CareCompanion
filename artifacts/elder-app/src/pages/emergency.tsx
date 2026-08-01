import { useState, useEffect, useRef } from "react";
import { AlertTriangle, Phone, Plus, X, Trash2, XCircle } from "lucide-react";

const AVATAR_COLORS = [
  "bg-sky-blue-100 text-sky-blue-700",
  "bg-pink-100 text-pink-700",
  "bg-mint-100 text-mint-700",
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

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function EmergencyPage() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [alertActive, setAlertActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [contacts, setContacts] = useState<Contact[]>(loadContacts);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [phone, setPhone] = useState("");
  const [nameError, setNameError] = useState("");
  const [relationError, setRelationError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const emergencyLocation = localStorage.getItem("emergency_location");

  useEffect(() => {
    if (alertActive) {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [alertActive]);

  function activateAlert() {
    setShowConfirm(false);
    setAlertActive(true);
    setTimeout(() => {
      window.location.href = "tel:911";
    }, 1500);
  }

  function cancelAlert() {
    setAlertActive(false);
    setElapsed(0);
  }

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
    const updated = [...contacts, newContact];
    setContacts(updated);
    saveContacts(updated);
    handleCancelForm();
  }

  function handleCancelForm() {
    setName(""); setRelation(""); setPhone("");
    setNameError(""); setRelationError(""); setPhoneError("");
    setShowForm(false);
  }

  function handleDelete(id: number) {
    const updated = contacts.filter(c => c.id !== id);
    setContacts(updated);
    saveContacts(updated);
  }

  return (
    <>
      {/* ── ALERT ACTIVE OVERLAY ── */}
      {alertActive && (
        <>
          <style>{`
            @keyframes sos-pulse {
              0%   { background-color: #ffffff; }
              50%  { background-color: #fecaca; }
              100% { background-color: #ffffff; }
            }
            .sos-pulse-bg { animation: sos-pulse 1.2s ease-in-out infinite; }

            @keyframes sos-icon-pop {
              0%, 100% { transform: scale(1);   opacity: 1; }
              50%       { transform: scale(1.12); opacity: 0.85; }
            }
            .sos-icon-pop { animation: sos-icon-pop 1.2s ease-in-out infinite; }

            @keyframes sos-ring {
              0%   { box-shadow: 0 0 0 0   rgba(220,38,38,0.6); }
              70%  { box-shadow: 0 0 0 40px rgba(220,38,38,0);   }
              100% { box-shadow: 0 0 0 0   rgba(220,38,38,0);    }
            }
            .sos-ring { animation: sos-ring 1.4s ease-out infinite; }
          `}</style>

          <div className="sos-pulse-bg fixed inset-0 z-[9999] flex flex-col items-center justify-center px-6">
            {/* Ripple + icon */}
            <div className="sos-ring w-48 h-48 rounded-full bg-coral-500 flex items-center justify-center mb-10">
              <div className="sos-icon-pop flex flex-col items-center justify-center">
                <AlertTriangle size={72} strokeWidth={2.5} className="text-white mb-1" />
                <span className="text-[36px] font-black text-white tracking-widest leading-none">SOS</span>
              </div>
            </div>

            {/* Status text */}
            <h1 className="text-[34px] font-black text-coral-700 text-center leading-tight mb-3">
              Emergency Alert Active
            </h1>
            <p className="text-[22px] font-semibold text-coral-600/80 text-center mb-3">
              Help has been notified.
            </p>

            {/* Timer */}
            <div className="bg-white/70 border-2 border-coral-200 rounded-2xl px-8 py-3 mb-12">
              <span className="text-[22px] font-bold text-coral-700 font-mono">
                Alert active for {formatElapsed(elapsed)}
              </span>
            </div>

            {/* Cancel button */}
            <button
              onClick={cancelAlert}
              data-testid="btn-cancel-alert"
              className="w-full max-w-sm flex items-center justify-center gap-3 bg-white border-4 border-coral-500 text-coral-600 rounded-[2rem] py-6 text-[26px] font-black active:scale-95 transition-all shadow-xl"
            >
              <XCircle size={34} strokeWidth={2.5} />
              Cancel Alert
            </button>

            <p className="text-[18px] text-coral-400 font-medium mt-6 text-center">
              Tap "Cancel Alert" only if this was a mistake.
            </p>
          </div>
        </>
      )}

      {/* ── NORMAL PAGE ── */}
      <div className="p-6 max-w-md mx-auto min-h-[calc(100dvh-148px)] flex flex-col animate-in fade-in slide-in-from-bottom-3 duration-300">
        <header className="mb-6 text-center">
          <p className="text-[22px] text-muted-foreground font-medium">
            Tap a button below to get help immediately.
          </p>
        </header>
        {emergencyLocation && (
          <div className="mb-6 bg-red-50 border border-red-300 rounded-xl p-4 text-center">
            <p className="font-bold text-red-700">
              Last Emergency Location
            </p>

            <a
              href={emergencyLocation}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline break-all"
            >
              Open in Google Maps
            </a>
          </div>
        )}
        {/* SOS Button */}
        <div className="flex justify-center mb-10">
          <button
            onClick={() => setShowConfirm(true)}
            className="w-60 h-60 rounded-full bg-destructive shadow-[0_8px_40px_rgba(225,29,72,0.35)] border-8 border-white flex flex-col items-center justify-center text-white active:scale-95 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-destructive focus-visible:ring-offset-4"
            data-testid="btn-sos-main"
          >
            <AlertTriangle size={72} strokeWidth={2.5} className="mb-2" />
            <span className="text-[40px] font-black tracking-widest">SOS</span>
            <span className="text-[20px] font-bold opacity-90 mt-1">Call 911</span>
          </button>
        </div>

        {/* Emergency Contacts */}
        <div className="flex-1">
          <h2 className="text-[22px] font-bold text-primary mb-4">Emergency Contacts</h2>

          {contacts.length === 0 ? (
            <div data-testid="text-empty-emergency" className="text-center py-8 px-4">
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
            <div className="space-y-3">
              {contacts.map(contact => (
                <div
                  key={contact.id}
                  data-testid={`card-emergency-contact-${contact.id}`}
                  className="bg-gradient-to-br from-white to-muted/20 border-2 border-border/60 rounded-3xl p-5 flex items-center gap-4 shadow-sm transition-all duration-200"
                >
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 text-2xl font-bold border-2 border-white shadow-sm ${AVATAR_COLORS[contact.colorIndex % AVATAR_COLORS.length]}`}>
                    {contact.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[24px] font-bold text-primary truncate">{contact.name}</h3>
                    <p className="text-[19px] text-muted-foreground font-medium">{contact.relation}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleDelete(contact.id)}
                      data-testid={`button-delete-emergency-${contact.id}`}
                      aria-label={`Delete ${contact.name}`}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 active:scale-90 transition-all"
                    >
                      <Trash2 size={19} />
                    </button>
                    <a
                      href={`tel:${contact.phone}`}
                      data-testid={`button-emergency-call-${contact.id}`}
                      className="w-14 h-14 rounded-2xl bg-mint-500 text-white flex items-center justify-center active:scale-95 transition-transform shadow-md"
                      aria-label={`Call ${contact.name}`}
                    >
                      <Phone size={26} fill="currentColor" />
                    </a>
                  </div>
                </div>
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
      </div>

      {/* Add Contact Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-background rounded-t-[2rem] p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom-6 duration-250">
            <div className="flex items-center justify-between mb-7">
              <h2 className="text-[28px] font-bold text-primary">Emergency Contact</h2>
              <button
                data-testid="button-close-emergency-form"
                onClick={handleCancelForm}
                className="w-11 h-11 rounded-full bg-muted flex items-center justify-center active:scale-90 transition-transform"
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="emergency-name" className="block text-[19px] font-bold text-foreground mb-2">Name</label>
                <input
                  id="emergency-name"
                  data-testid="input-emergency-name"
                  type="text"
                  value={name}
                  onChange={e => { setName(e.target.value); setNameError(""); }}
                  placeholder="e.g. Mary"
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all ${nameError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {nameError && <p className="text-[17px] font-semibold text-destructive mt-1.5 px-1">{nameError}</p>}
              </div>

              <div>
                <label htmlFor="emergency-relation" className="block text-[19px] font-bold text-foreground mb-2">Relationship</label>
                <input
                  id="emergency-relation"
                  data-testid="input-emergency-relation"
                  type="text"
                  value={relation}
                  onChange={e => { setRelation(e.target.value); setRelationError(""); }}
                  placeholder="e.g. Daughter"
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all ${relationError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {relationError && <p className="text-[17px] font-semibold text-destructive mt-1.5 px-1">{relationError}</p>}
              </div>

              <div>
                <label htmlFor="emergency-phone" className="block text-[19px] font-bold text-foreground mb-2">Phone Number</label>
                <input
                  id="emergency-phone"
                  data-testid="input-emergency-phone"
                  type="tel"
                  value={phone}
                  onChange={e => { setPhone(e.target.value); setPhoneError(""); }}
                  placeholder="e.g. 123-456-7890"
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all ${phoneError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {phoneError && (
                  <p data-testid="text-emergency-phone-error" className="text-[17px] font-semibold text-destructive mt-1.5 px-1">
                    {phoneError}
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  data-testid="button-cancel-emergency"
                  onClick={handleCancelForm}
                  className="flex-1 border-2 border-border rounded-2xl py-4 text-[20px] font-bold text-foreground active:scale-95 transition-transform bg-muted/40"
                >
                  Cancel
                </button>
                <button
                  data-testid="button-save-emergency-contact"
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

      {/* 911 Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6">
          <div className="w-full max-w-sm bg-destructive rounded-[2rem] p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="mx-auto w-24 h-24 bg-white text-destructive rounded-full flex items-center justify-center mb-6">
              <AlertTriangle size={48} strokeWidth={3} />
            </div>
            <h2 className="text-[36px] font-black text-white text-center mb-4">Call 911?</h2>
            <p className="text-[22px] text-white/90 font-medium text-center leading-snug mb-8">
              This will call emergency services immediately. Are you sure?
            </p>
            <div className="flex flex-col gap-4">
              <button
                onClick={activateAlert}
                className="w-full h-[72px] text-[26px] font-bold rounded-2xl bg-white text-destructive active:scale-95 transition-transform shadow-md"
              >
                Yes, Call 911
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="w-full h-[68px] text-[22px] font-bold rounded-2xl bg-transparent border-2 border-white text-white active:scale-95 transition-transform"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
