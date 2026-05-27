import { useState, useEffect } from "react";
import { Pill, Check, Clock, Plus, X } from "lucide-react";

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
  const [meds, setMeds] = useState<Medication[]>(loadMeds);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    saveMeds(meds);
  }, [meds]);

  const toggleTaken = (id: number) => {
    setMeds(prev => prev.map(m => m.id === id ? { ...m, taken: !m.taken } : m));
  };

  function handleSave() {
    if (!name.trim()) { setError("Please enter a medication name."); return; }
    if (!dosage.trim()) { setError("Please enter a dosage."); return; }
    if (!time.trim()) { setError("Please enter a time."); return; }

    const newMed: Medication = {
      id: Date.now(),
      name: name.trim(),
      dosage: dosage.trim(),
      time: time.trim(),
      taken: false,
      colorIndex: meds.length % MED_COLORS.length,
    };

    setMeds(prev => [...prev, newMed]);
    setName("");
    setDosage("");
    setTime("");
    setError("");
    setShowForm(false);
  }

  function handleCancel() {
    setName("");
    setDosage("");
    setTime("");
    setError("");
    setShowForm(false);
  }

  const pending = meds.filter(m => !m.taken);
  const completed = meds.filter(m => m.taken);

  return (
    <div className="p-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">My Medications</h1>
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
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-background rounded-t-3xl p-6 pb-10 shadow-2xl animate-in slide-in-from-bottom-8 duration-300">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[28px] font-bold text-primary">New Medication</h2>
              <button
                data-testid="button-close-med-form"
                onClick={handleCancel}
                className="w-12 h-12 rounded-full bg-muted flex items-center justify-center active:scale-95 transition-transform"
                aria-label="Close"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="med-name" className="block text-[20px] font-bold text-foreground mb-2">
                  Medication Name
                </label>
                <input
                  id="med-name"
                  data-testid="input-med-name"
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Lisinopril"
                  className="w-full text-[22px] font-medium border-2 border-border rounded-2xl px-5 py-4 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label htmlFor="med-dosage" className="block text-[20px] font-bold text-foreground mb-2">
                  Dosage
                </label>
                <input
                  id="med-dosage"
                  data-testid="input-med-dosage"
                  type="text"
                  value={dosage}
                  onChange={e => setDosage(e.target.value)}
                  placeholder="e.g. 10 mg"
                  className="w-full text-[22px] font-medium border-2 border-border rounded-2xl px-5 py-4 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label htmlFor="med-time" className="block text-[20px] font-bold text-foreground mb-2">
                  Time
                </label>
                <input
                  id="med-time"
                  data-testid="input-med-time"
                  type="text"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  placeholder="e.g. 8:00 AM"
                  className="w-full text-[22px] font-medium border-2 border-border rounded-2xl px-5 py-4 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {error && (
                <p data-testid="text-med-form-error" className="text-[18px] font-semibold text-destructive">
                  {error}
                </p>
              )}

              <button
                data-testid="button-save-medication"
                onClick={handleSave}
                className="w-full bg-primary text-primary-foreground rounded-2xl py-5 text-[24px] font-bold active:scale-95 transition-transform shadow-md mt-2"
              >
                Save Medication
              </button>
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
            <h2 className="text-[24px] font-bold text-primary mb-4 flex items-center gap-2">
              <Clock size={28} className="text-accent" />
              To Take
            </h2>
            <div className="space-y-4">
              {pending.map(med => (
                <div
                  key={med.id}
                  className="bg-white rounded-3xl p-5 border-2 border-border shadow-sm flex items-center gap-4"
                  data-testid={`card-med-${med.id}`}
                >
                  <div className={`p-4 rounded-2xl border-2 ${MED_COLORS[med.colorIndex % MED_COLORS.length]}`}>
                    <Pill size={36} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[24px] font-bold text-primary truncate">{med.name}</h3>
                    <p className="text-[18px] text-muted-foreground font-medium">{med.dosage}</p>
                    <div className="text-[20px] font-bold text-primary mt-1">{med.time}</div>
                  </div>
                  <button
                    onClick={() => toggleTaken(med.id)}
                    className="shrink-0 w-[80px] h-[80px] rounded-full border-4 border-border flex flex-col items-center justify-center bg-gray-50 text-muted-foreground active:scale-95 transition-all"
                    data-testid={`button-take-${med.id}`}
                    aria-label={`Mark ${med.name} as taken`}
                  >
                    <Check size={32} strokeWidth={3} className="mb-1" />
                    <span className="text-[14px] font-bold">Take</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {completed.length > 0 && (
          <section>
            <h2 className="text-[24px] font-bold text-emerald-700 mb-4 flex items-center gap-2">
              <Check size={28} />
              Already Taken
            </h2>
            <div className="space-y-4">
              {completed.map(med => (
                <div
                  key={med.id}
                  className="bg-emerald-50/50 rounded-3xl p-5 border-2 border-emerald-100 flex items-center gap-4 opacity-75"
                  data-testid={`card-med-taken-${med.id}`}
                >
                  <div className="p-4 rounded-2xl border-2 bg-emerald-100 text-emerald-700 border-emerald-200">
                    <Pill size={36} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[24px] font-bold text-emerald-900 truncate line-through">{med.name}</h3>
                    <div className="text-[18px] font-bold text-emerald-700 mt-1">Taken at {med.time}</div>
                  </div>
                  <button
                    onClick={() => toggleTaken(med.id)}
                    className="shrink-0 w-[80px] h-[80px] rounded-full bg-emerald-100 text-emerald-700 flex flex-col items-center justify-center active:scale-95 transition-all"
                    data-testid={`button-undo-${med.id}`}
                    aria-label={`Undo taking ${med.name}`}
                  >
                    <Check size={36} strokeWidth={4} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
