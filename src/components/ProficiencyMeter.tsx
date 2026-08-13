export function ProficiencyMeter({ proficiency, max = 5 }: { proficiency: number; max?: number }) {
  return (
    <div className="flex items-center gap-1" role="img" aria-label={`Proficiency ${proficiency} out of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`h-2.5 w-2.5 rounded-xs border ${
            i < proficiency ? "border-violet-600 bg-violet-600" : "border-slate-300 bg-transparent"
          }`}
        />
      ))}
    </div>
  );
}
