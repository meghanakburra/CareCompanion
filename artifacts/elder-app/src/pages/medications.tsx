import { useState, useEffect } from "react";
import { Pill, Check, Clock, Plus, X, Trash2, Phone, MapPin, Store, Save, Edit2, FileText } from "lucide-react";
import { useVoiceGuide } from "@/lib/voice-guide";

const MED_COLORS = [
  "bg-sky-blue-100 text-sky-blue-700 border-sky-blue-200",
  "bg-purple-100 text-purple-800 border-purple-200",
  "bg-amber-100 text-amber-800 border-amber-200",
  "bg-mint-100 text-mint-800 border-mint-200",
  "bg-coral-100 text-coral-700 border-coral-200",
  "bg-teal-100 text-teal-800 border-teal-200",
];

type Medication = {
  id: number;
  name: string;
  dosage: string;
  time: string;
  taken: boolean;
  colorIndex: number;
  notes?: string; // 💡 Added optional notes property
};

type PharmacyInfo = {
  name: string;
  phone: string;
  address: string;
};

function loadMeds(): Medication[] {
  try {
    const stored = localStorage.getItem("carecompanion_meds_v1");
    if (stored) return JSON.parse(stored) as Medication[];
  } catch {}
  return [];
}

function saveMeds(meds: Medication[]) {
  try {
    localStorage.setItem("carecompanion_meds_v1", JSON.stringify(meds));
  } catch {}
}

function loadPharmacy(): PharmacyInfo | null {
  try {
    const stored = localStorage.getItem("carecompanion_pharmacy_v1");
    if (stored) return JSON.parse(stored) as PharmacyInfo;
  } catch {}
  return null;
}

function savePharmacy(info: PharmacyInfo | null) {
  try {
    if (info) {
      localStorage.setItem("carecompanion_pharmacy_v1", JSON.stringify(info));
    } else {
      localStorage.removeItem("carecompanion_pharmacy_v1");
    }
  } catch {}
}

export default function MedicationsPage() {
  const { voiceEnabled, speak } = useVoiceGuide();
  const [meds, setMeds] = useState<Medication[]>(loadMeds);
  const [pharmacy, setPharmacy] = useState<PharmacyInfo | null>(loadPharmacy);
  const [isEditingPharmacy, setIsEditingPharmacy] = useState(false);

  // Pharmacy Form States
  const [phName, setPhName] = useState(pharmacy?.name || "");
  const [phPhone, setPhPhone] = useState(pharmacy?.phone || "");
  const [phAddress, setPhAddress] = useState(pharmacy?.address || "");

  // Medication Form States
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState(""); // 💡 Added notes state
  const [nameError, setNameError] = useState("");
  const [dosageError, setDosageError] = useState("");
  const [timeError, setTimeError] = useState("");

  useEffect(() => {
    saveMeds(meds);
  }, [meds]);

  const toggleTaken = (id: number) => {
    setMeds(prev => prev.map(m => m.id === id ? { ...m, taken: !m.taken } : m));
  };

  function handleDelete(id: number) {
    setMeds(prev => prev.filter(m => m.id !== id));
  }

  function formatTime(raw: string): string {
    if (!raw) return "";
    const [h, m] = raw.split(":");
    const hour = parseInt(h, 10);
    const suffix = hour >= 12 ? "PM" : "AM";
    const display = hour % 12 === 0 ? 12 : hour % 12;
    return `${display}:${m} ${suffix}`;
  }

  function handleSavePharmacy() {
    if (!phName.trim()) return;
    const info: PharmacyInfo = {
      name: phName.trim(),
      phone: phPhone.trim(),
      address: phAddress.trim()
    };
    setPharmacy(info);
    savePharmacy(info);
    setIsEditingPharmacy(false);
  }

  function handleSave() {
    let valid = true;

    if (!name.trim() || !/[a-zA-Z]/.test(name)) {
      setNameError("Please enter a valid medication name (must contain letters).");
      valid = false;
    } else {
      setNameError("");
    }

    if (!dosage.trim() || !/\d/.test(dosage)) {
      setDosageError("Please enter a valid dosage that includes a number (e.g., 10 mg).");
      valid = false;
    } else {
      setDosageError("");
    }

    if (!time.trim()) {
      setTimeError("Please select a time.");
      valid = false;
    } else {
      setTimeError("");
    }

    if (!valid) return;

    const newMed: Medication = {
      id: Date.now(),
      name: name.trim(),
      dosage: dosage.trim(),
      time: formatTime(time),
      taken: false,
      colorIndex: meds.length % MED_COLORS.length,
      notes: notes.trim() || undefined // 💡 Store notes if present
    };

    setMeds(prev => [...prev, newMed]);
    handleCancel();
  }

  function handleCancel() {
    setName("");
    setDosage("");
    setTime("");
    setNotes(""); // 💡 Reset notes field
    setNameError("");
    setDosageError("");
    setTimeError("");
    setShowForm(false);
  }

  const pending = meds.filter(m => m.taken === false);
  const completed = meds.filter(m => m.taken === true);

  return (
    <div className="p-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-3 duration-300">

      {/* 🏥 DYNAMIC PHARMACY CONTAINER */}
      <section className="mb-6 bg-white border-2 border-slate-100 rounded-3xl p-5 shadow-sm">
        {!pharmacy || isEditingPharmacy ? (
          /* SETUP / EDIT VIEW */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store size={20} className="text-primary" />
                <h2 className="text-[18px] font-bold text-slate-800">
                  {pharmacy ? "Edit Pharmacy Details" : "Set Up Your Pharmacy"}
                </h2>
              </div>
              {pharmacy && (
                <button 
                  onClick={() => setIsEditingPharmacy(false)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="Pharmacy Name (e.g. Walgreens)"
                value={phName}
                onChange={e => setPhName(e.target.value)}
                className="w-full text-[17px] font-medium border-2 rounded-xl px-4 py-2.5 bg-muted/20 focus:outline-none focus:bg-white"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={phPhone}
                onChange={e => setPhPhone(e.target.value)}
                className="w-full text-[17px] font-medium border-2 rounded-xl px-4 py-2.5 bg-muted/20 focus:outline-none focus:bg-white"
              />
              <input
                type="text"
                placeholder="Pharmacy Address"
                value={phAddress}
                onChange={e => setPhAddress(e.target.value)}
                className="w-full text-[17px] font-medium border-2 rounded-xl px-4 py-2.5 bg-muted/20 focus:outline-none focus:bg-white"
              />
              <button
                onClick={handleSavePharmacy}
                disabled={!phName.trim()}
                className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3 rounded-xl disabled:opacity-50 text-[16px]"
              >
                <Save size={18} /> Save Pharmacy Profile
              </button>
            </div>
          </div>
        ) : (
          /* ACTIVE DISPLAY VIEW */
          <div 
            onClick={() => voiceEnabled && speak(`Your saved pharmacy is ${pharmacy.name} located at ${pharmacy.address || "unspecified location"}`)}
            className="flex flex-col gap-3.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-red-50 text-red-600">
                  <Store size={22} />
                </div>
                <h2 className="text-[20px] font-bold text-slate-800">My Pharmacy Profile</h2>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsEditingPharmacy(true); }}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg bg-slate-50 border border-slate-100"
                aria-label="Edit pharmacy details"
              >
                <Edit2 size={16} />
              </button>
            </div>

            <div className="space-y-1.5 pl-1">
              <p className="text-[22px] font-black text-slate-900 leading-tight truncate">{pharmacy.name}</p>
              {pharmacy.address && (
                <div className="flex items-center gap-1.5 text-muted-foreground text-[16px] font-medium">
                  <MapPin size={16} className="shrink-0 text-slate-400" />
                  <span className="truncate">{pharmacy.address}</span>
                </div>
              )}
            </div>

            {pharmacy.phone && (
              <a 
                href={`tel:${pharmacy.phone.replace(/\D/g, "")}`}
                onClick={(e) => e.stopPropagation()} 
                className="w-full flex items-center justify-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl py-3.5 text-[18px] font-bold active:scale-[0.98] transition-transform shadow-sm"
              >
                <Phone size={20} fill="currentColor" />
                Call Pharmacy for Refills
              </a>
            )}
          </div>
        )}
      </section>

      <header className="mb-6">
        <p className="text-[20px] text-muted-foreground font-medium">
          {meds.length === 0 ? "No medications scheduled yet." : `${pending.length} left to take today.`}
        </p>
      </header>

      {/* Add New Medication Button */}
      <button
        data-testid="button-add-medication"
        onClick={() => setShowForm(true)}
        className="w-full mb-6 flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-3xl py-5 px-6 text-[22px] font-bold active:scale-95 transition-transform shadow-md"
      >
        <Plus size={28} strokeWidth={2.5} />
        Add New Medication
      </button>

      {/* Add Medication Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-background rounded-t-[2rem] p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom-6 duration-250">
            <div className="flex items-center justify-between mb-7">
              <h2 className="text-[28px] font-bold text-primary">New Medication</h2>
              <button
                data-testid="button-close-med-form"
                onClick={handleCancel}
                className="w-11 h-11 rounded-full bg-muted flex items-center justify-center active:scale-90 transition-transform"
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="med-name" className="block text-[19px] font-bold text-foreground mb-2">
                  Medication Name
                </label>
                <input
                  id="med-name"
                  data-testid="input-med-name"
                  type="text"
                  value={name}
                  onChange={e => { setName(e.target.value); setNameError(""); }}
                  placeholder="e.g. Lisinopril"
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all ${nameError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {nameError && (
                  <p data-testid="text-med-name-error" className="text-[17px] font-semibold text-destructive mt-1.5 px-1">{nameError}</p>
                )}
              </div>

              <div>
                <label htmlFor="med-dosage" className="block text-[19px] font-bold text-foreground mb-2">
                  Dosage
                </label>
                <input
                  id="med-dosage"
                  data-testid="input-med-dosage"
                  type="text"
                  value={dosage}
                  onChange={e => { setDosage(e.target.value); setDosageError(""); }}
                  placeholder="e.g. 10 mg"
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all ${dosageError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {dosageError && (
                  <p data-testid="text-med-dosage-error" className="text-[17px] font-semibold text-destructive mt-1.5 px-1">{dosageError}</p>
                )}
              </div>

              <div>
                <label htmlFor="med-time" className="block text-[19px] font-bold text-foreground mb-2">
                  Time
                </label>
                <input
                  id="med-time"
                  data-testid="input-med-time"
                  type="time"
                  value={time}
                  onChange={e => { setTime(e.target.value); setTimeError(""); }}
                  className={`w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground focus:outline-none focus:bg-white transition-all ${timeError ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
                />
                {timeError && (
                  <p data-testid="text-med-time-error" className="text-[17px] font-semibold text-destructive mt-1.5 px-1">{timeError}</p>
                )}
              </div>

              {/* 💡 New Notes / Instructions Input Field */}
              <div>
                <label htmlFor="med-notes" className="block text-[19px] font-bold text-foreground mb-2">
                  Special Notes / Side Effects <span className="text-sm font-normal text-muted-foreground">(Optional)</span>
                </label>
                <input
                  id="med-notes"
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. Take with food, May cause drowsiness"
                  className="w-full text-[21px] font-medium border-2 rounded-2xl px-5 py-[14px] bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-white transition-all border-border focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  data-testid="button-cancel-medication"
                  onClick={handleCancel}
                  className="flex-1 border-2 border-border rounded-2xl py-4 text-[20px] font-bold text-foreground active:scale-95 transition-transform bg-muted/40"
                >
                  Cancel
                </button>
                <button
                  data-testid="button-save-medication"
                  onClick={handleSave}
                  className="flex-[2] bg-primary text-primary-foreground rounded-2xl py-4 text-[20px] font-bold active:scale-95 transition-transform shadow-md"
                >
                  Save Medication
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {meds.length === 0 && (
        <div
          data-testid="text-empty-meds"
          className="flex flex-col items-center justify-center text-center py-20 px-4"
        >
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <Pill size={44} className="text-primary/50" />
          </div>
          <p className="text-[22px] font-semibold text-muted-foreground leading-relaxed">
            No medications added yet.
            <br />
            Tap the button above to schedule your first pill!
          </p>
        </div>
      )}

      {/* Medication Lists */}
      <div className="space-y-8">
        {pending.length > 0 && (
          <section>
            <h2 className="text-[22px] font-bold text-primary mb-4 flex items-center gap-2">
              <Clock size={26} className="text-accent" />
              To Take
            </h2>
            <div className="space-y-3">
              {pending.map(med => (
                <div
                  key={med.id}
                  data-testid={`card-med-${med.id}`}
                  onClick={() => voiceEnabled && speak(`Take ${med.name}, ${med.dosage}, at ${med.time}.${med.notes ? ' Instruction: ' + med.notes : ''}`)}
                  className={`bg-gradient-to-br from-white to-muted/20 rounded-3xl p-5 border-2 shadow-sm flex items-center gap-4 transition-all duration-200 ${voiceEnabled ? "border-primary/40 cursor-pointer active:scale-[0.98] hover:border-primary/60 hover:shadow-md" : "border-border/60"}`}
                >
                  <div className={`p-4 rounded-2xl border-2 shrink-0 ${MED_COLORS[med.colorIndex % MED_COLORS.length]}`}>
                    <Pill size={34} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[22px] font-bold text-primary truncate">{med.name}</h3>
                    <p className="text-[17px] text-muted-foreground font-medium">{med.dosage}</p>
                    <div className="text-[19px] font-bold text-primary mt-1">{med.time}</div>

                    {/* 💡 Interactive Notes Display Badge */}
                    {med.notes && (
                      <div className="mt-2 inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold px-2.5 py-1 rounded-xl max-w-full">
                        <FileText size={13} className="shrink-0 text-amber-600" />
                        <span className="truncate">{med.notes}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(med.id); }}
                      data-testid={`button-delete-med-${med.id}`}
                      aria-label={`Delete ${med.name}`}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 active:scale-90 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleTaken(med.id); }}
                      className="w-[68px] h-[68px] rounded-full border-4 border-border flex flex-col items-center justify-center bg-gray-50 text-muted-foreground active:scale-95 transition-all"
                      data-testid={`button-take-${med.id}`}
                      aria-label={`Mark ${med.name} as taken`}
                    >
                      <Check size={28} strokeWidth={3} className="mb-0.5" />
                      <span className="text-[13px] font-bold">Take</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {completed.length > 0 && (
          <section>
            <h2 className="text-[22px] font-bold text-mint-700 mb-4 flex items-center gap-2">
              <Check size={26} />
              Already Taken
            </h2>
            <div className="space-y-3">
              {completed.map(med => (
                <div
                  key={med.id}
                  data-testid={`card-med-taken-${med.id}`}
                  onClick={() => voiceEnabled && speak(`${med.name}, ${med.dosage}. Already taken at ${med.time}.`)}
                  className={`bg-gradient-to-br from-mint-50 to-mint-50/30 rounded-3xl p-5 border-2 flex items-center gap-4 opacity-80 transition-all duration-200 ${voiceEnabled ? "border-mint-300 cursor-pointer active:scale-[0.98]" : "border-mint-100"}`}
                >
                  <div className="p-4 rounded-2xl border-2 bg-mint-100 text-mint-700 border-mint-200 shrink-0">
                    <Pill size={34} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[22px] font-bold text-mint-900 truncate line-through">{med.name}</h3>
                    <div className="text-[17px] font-bold text-mint-700 mt-1">Taken at {med.time}</div>

                    {/* 💡 Completed Notes display style */}
                    {med.notes && (
                      <p className="text-xs text-mint-600/80 mt-1 font-medium italic truncate">
                        Note: {med.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(med.id); }}
                      data-testid={`button-delete-taken-${med.id}`}
                      aria-label={`Delete ${med.name}`}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-mint-400 hover:text-destructive hover:bg-destructive/10 active:scale-90 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleTaken(med.id); }}
                      className="w-[68px] h-[68px] rounded-full bg-mint-100 text-mint-700 flex flex-col items-center justify-center active:scale-95 transition-all"
                      data-testid={`button-undo-${med.id}`}
                      aria-label={`Undo taking ${med.name}`}
                    >
                      <Check size={32} strokeWidth={4} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
