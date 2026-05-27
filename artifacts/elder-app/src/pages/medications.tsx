import { useState } from "react";
import { Pill, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const SAMPLE_MEDS = [
  { id: 1, name: "Lisinopril", dosage: "10 mg - Blood Pressure", time: "8:00 AM", taken: false, color: "bg-blue-100 text-blue-800 border-blue-200" },
  { id: 2, name: "Atorvastatin", dosage: "20 mg - Cholesterol", time: "8:00 AM", taken: true, color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  { id: 3, name: "Metformin", dosage: "40 mg", time: "6:00 PM", taken: false, color: "bg-purple-100 text-purple-800 border-purple-200" },
  { id: 4, name: "Vitamin D3", dosage: "1000 IU", time: "6:00 PM", taken: false, color: "bg-amber-100 text-amber-800 border-amber-200" },
];

export default function MedicationsPage() {
  const [meds, setMeds] = useState(SAMPLE_MEDS);

  const toggleTaken = (id: number) => {
    setMeds(meds.map(m => m.id === id ? { ...m, taken: !m.taken } : m));
  };

  const pending = meds.filter(m => !m.taken);
  const completed = meds.filter(m => m.taken);

  return (
    <div className="p-6 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">My Medications</h1>
        <p className="text-[20px] text-muted-foreground font-medium">
          {pending.length} left to take today.
        </p>
      </header>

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
                  data-testid={`med-${med.id}`}
                >
                  <div className={`p-4 rounded-2xl border-2 ${med.color}`}>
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
                    data-testid={`btn-take-${med.id}`}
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
                >
                  <div className={`p-4 rounded-2xl border-2 bg-emerald-100 text-emerald-700 border-emerald-200`}>
                    <Pill size={36} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[24px] font-bold text-emerald-900 truncate line-through">{med.name}</h3>
                    <div className="text-[18px] font-bold text-emerald-700 mt-1">Taken at {med.time}</div>
                  </div>
                  <button
                    onClick={() => toggleTaken(med.id)}
                    className="shrink-0 w-[80px] h-[80px] rounded-full bg-emerald-100 text-emerald-700 flex flex-col items-center justify-center active:scale-95 transition-all"
                    data-testid={`btn-undo-${med.id}`}
                    aria-label={`Undo taking ${med.name}`}
                  >
                    <Check size={36} strokeWidth={4} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {pending.length === 0 && (
          <div className="text-center py-12 px-6 bg-emerald-50 rounded-3xl border-2 border-emerald-100">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check size={48} strokeWidth={4} />
            </div>
            <h2 className="text-3xl font-bold text-emerald-800 mb-2">All Done!</h2>
            <p className="text-[22px] text-emerald-700 font-medium">
              You've taken all your medications for now. Great job!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
