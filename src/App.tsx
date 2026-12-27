import { useMemo } from "react"
import { CollectionsSection } from "@/components/collections-section"
import { FeaturedCollection } from "@/components/featured-collection"
import { Feed } from "@/components/feed"
import { SiteHeader } from "@/components/site-header"
import { Stats, type Stat } from "@/components/stats"
import { useCatalog, type Catalog } from "@/hooks/use-catalog"
import { useFilters } from "@/hooks/use-filters"
import { useOpenCollection } from "@/hooks/use-open-collection"
import { featuredCollection } from "@/lib/collections"
import { TYPE_FORMS } from "@/lib/items"

export default function App() {
  const state = useCatalog()

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-18 sm:px-10">
      {state.status === "ready" ? (
        <Page items={state.items} collections={state.collections} />
      ) : (
        <>
          <SiteHeader />
          <p className="py-15 text-center text-muted-foreground">
            {state.status === "loading" ? "Загружаю список…" : `Не получилось загрузить данные: ${state.error}`}
          </p>
        </>
      )}
    </div>
  )
}

function Page({ items, collections }: Catalog) {
  const [filters, update] = useFilters()
  const [openId, openCollection] = useOpenCollection()
  const featured = useMemo(() => featuredCollection(collections), [collections])

  const stats = useMemo<Stat[]>(
    () => [
      { value: collections.length, forms: ["подборка из постов", "подборки из постов", "подборок из постов"], accent: true },
      { value: items.filter((x) => x.type === "film").length, forms: TYPE_FORMS.film },
      { value: items.filter((x) => x.type === "series").length, forms: TYPE_FORMS.series },
      { value: items.filter((x) => x.type === "book").length, forms: TYPE_FORMS.book },
      { value: items.filter((x) => x.type === "show").length, forms: ["шоу и подкаст", "шоу и подкаста", "шоу и подкастов"] },
      { value: new Set(items.filter((x) => x.shot).map((x) => x.shot)).size, forms: ["скрин", "скрина", "скринов"] },
    ],
    [items, collections],
  )

  // «все» у аккаунта на карточке — фильтр ленты по этому аккаунту
  const pickAccount = (acc: string) => {
    update({ acc })
    document.getElementById("feed")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <>
      <SiteHeader collections={collections.length} items={items.length} />
      {featured && <FeaturedCollection collection={featured} onOpen={() => openCollection(featured.id)} />}
      <Stats stats={stats} />
      {collections.length > 0 && (
        <CollectionsSection
          collections={collections}
          openId={openId}
          onOpen={openCollection}
          onPickAccount={pickAccount}
        />
      )}
      <Feed items={items} filters={filters} update={update} onPickAccount={pickAccount} />
    </>
  )
}
