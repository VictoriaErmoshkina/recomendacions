import { plural } from "@/lib/items"

export interface Stat {
  value: number
  forms: [string, string, string]
  accent?: boolean
}

export function Stats({ stats }: { stats: Stat[] }) {
  return (
    <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
      {stats.map((s) => (
        <div key={s.forms[2]} className="flex flex-col-reverse gap-1.5 rounded-[18px] bg-card px-5 py-4">
          <dt className="text-[13px] text-muted-foreground">{plural(s.value, s.forms)}</dt>
          <dd className={s.accent ? "font-display text-[28px] font-bold text-primary" : "font-display text-[28px] font-bold"}>
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
