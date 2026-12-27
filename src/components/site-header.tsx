interface Props {
  collections?: number
  items?: number
}

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })

export function SiteHeader({ collections, items }: Props) {
  return (
    <header className="flex flex-wrap items-center gap-x-8 gap-y-3 py-5">
      <a href="./" className="font-display text-xl font-extrabold tracking-tight">
        рекомендасьоны<span className="text-primary">*</span>
      </a>
      {items != null && (
        <nav aria-label="Разделы" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => scrollTo("collections")}
            className="cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
          >
            Подборки · {collections}
          </button>
          <button
            type="button"
            onClick={() => scrollTo("feed")}
            className="cursor-pointer rounded-full bg-muted px-4 py-2 text-sm font-semibold text-soft hover:text-foreground"
          >
            Все рекомендации · {items}
          </button>
        </nav>
      )}
    </header>
  )
}
