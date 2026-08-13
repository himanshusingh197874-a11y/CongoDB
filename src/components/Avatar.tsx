export function initials(name: string) {
  return (
    name
      .split(" ")
      .filter((w) => /^[A-Z]/.test(w))
      .slice(0, 2)
      .map((w) => w[0])
      .join("") || name[0]
  );
}

export function Avatar({ name, highlight = false }: { name: string; highlight?: boolean }) {
  return (
    <div
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
        highlight ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600"
      }`}
    >
      {initials(name)}
    </div>
  );
}
