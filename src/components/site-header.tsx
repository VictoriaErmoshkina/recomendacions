import { ITEM_TYPES, TYPE_PLURAL, type Item } from "@/lib/items"

export function SiteHeader({ items }: { items: Item[] }) {
  const stats = [
    ...ITEM_TYPES.map((t) => ({ value: items.filter((x) => x.type === t).length, label: TYPE_PLURAL[t].toLowerCase() })),
    { value: new Set(items.flatMap((x) => x.src.map((s) => s[1]))).size, label: "постов-источников" },
    { value: new Set(items.filter((x) => x.shot).map((x) => x.shot)).size, label: "скринов" },
  ]

  return (
    <header className="bg-brand px-3.5 pt-5 pb-4 text-brand-foreground sm:px-4 sm:pt-9 sm:pb-7">
      <div className="mx-auto max-w-[1240px]">
        <h1 className="mb-1.5 font-serif text-[26px] leading-[1.05] font-bold sm:mb-2.5 sm:text-[clamp(32px,5vw,52px)]">
          Фильмы, сериалы, книги и подкасты из сохранённого
        </h1>
        <p className="hidden max-w-[66ch] opacity-90 sm:block">
          Всё, что нашлось в сохранённых публикациях Instagram и в папках со скринами, — с фильтрами по типу, жанру,
          стране и аккаунту, сортировкой и ссылками на исходные посты.
        </p>
        {items.length > 0 && (
          <dl className="no-scrollbar mt-2.5 flex gap-[18px] overflow-x-auto sm:mt-[18px] sm:flex-wrap sm:gap-x-7 sm:gap-y-2">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-none flex-col-reverse">
                <dt className="text-xs whitespace-nowrap opacity-85 sm:text-sm">{s.label}</dt>
                <dd className="font-serif text-[22px] leading-none font-bold sm:text-[30px]">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </header>
  )
}
