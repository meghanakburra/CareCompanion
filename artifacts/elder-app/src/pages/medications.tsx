import { useState, useEffect } from "react";
import { Pill, Check, Clock, Plus, X, Trash2 } from "lucide-react";
import { useVoiceGuide } from "@/lib/voice-guide";

const MED_COLORS = [
  "bg-blue-100 text-blue-800 border-blue-200",
  "bg-purple-100 text-purple-800 border-purple-200",
  "bg-amber-100 text-amber-800 border-amber-200",
  "bg-emerald-100 text-emerald-800 border-emerald-200",
  "bg-rose-100 text-rose-800 border-rose-200",
  "bg-teal-100 text-teal-800 border-teal-200",
];

type Medication = {
  id: number;
  name: string;
  dosage: string;
  time: string;
  taken: boolean;
  colorIndex: number;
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

export default function MedicationsPage() {
  const { voiceEnabled, speak } = useVoiceGuide();
  const [meds, setMeds] = useState<Medication[]>(loadMeds);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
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
    };

    setMeds(prev => [...prev, newMed]);
    handleCancel();
  }

  function handleCancel() {
    setName("");
    setDosage("");
    setTime("");
    setNameError("");
    setDosageError("");
    setTimeError("");
    setShowForm(false);
  }

  const pending = meds.filter(m => !m.taken);
  const completed = meds.filter(m => m.taken);

  return (
    <div className="p-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-3 duration-300">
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
                  onClick={() => voiceEnabled && speak(`Take ${med.name}, ${med.dosage}, at ${med.time}.`)}
                  className={`bg-gradient-to-br from-white to-muted/20 rounded-3xl p-5 border-2 shadow-sm flex items-center gap-4 transition-all duration-200 ${voiceEnabled ? "border-primary/40 cursor-pointer active:scale-[0.98] hover:border-primary/60 hover:shadow-md" : "border-border/60"}`}
                >
                  <div className={`p-4 rounded-2xl border-2 shrink-0 ${MED_COLORS[med.colorIndex % MED_COLORS.length]}`}>
                    <Pill size={34} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[22px] font-bold text-primary truncate">{med.name}</h3>
                    <p className="text-[17px] text-muted-foreground font-medium">{med.dosage}</p>
                    <div className="text-[19px] font-bold text-primary mt-1">{med.time}</div>
                  </div>
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleDelete(med.id)}
                      data-testid={`button-delete-med-${med.id}`}
                      aria-label={`Delete ${med.name}`}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 active:scale-90 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button
                      onClick={() => toggleTaken(med.id)}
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
            <h2 className="text-[22px] font-bold text-emerald-700 mb-4 flex items-center gap-2">
              <Check size={26} />
              Already Taken
            </h2>
            <div className="space-y-3">
              {completed.map(med => (
                <div
                  key={med.id}
                  data-testid={`card-med-taken-${med.id}`}
                  onClick={() => voiceEnabled && speak(`${med.name}, ${med.dosage}. Already taken at ${med.time}.`)}
                  className={`bg-gradient-to-br from-emerald-50 to-emerald-50/30 rounded-3xl p-5 border-2 flex items-center gap-4 opacity-80 transition-all duration-200 ${voiceEnabled ? "border-emerald-300 cursor-pointer active:scale-[0.98]" : "border-emerald-100"}`}
                >
                  <div className="p-4 rounded-2xl border-2 bg-emerald-100 text-emerald-700 border-emerald-200 shrink-0">
                    <Pill size={34} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[22px] font-bold text-emerald-900 truncate line-through">{med.name}</h3>
                    <div className="text-[17px] font-bold text-emerald-700 mt-1">Taken at {med.time}</div>
                  </div>
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleDelete(med.id)}
                      data-testid={`button-delete-taken-${med.id}`}
                      aria-label={`Delete ${med.name}`}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-emerald-400 hover:text-destructive hover:bg-destructive/10 active:scale-90 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button
                      onClick={() => toggleTaken(med.id)}
                      className="w-[68px] h-[68px] rounded-full bg-emerald-100 text-emerald-700 flex flex-col items-center justify-center active:scale-95 transition-all"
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
