import { useState } from "react"
import { useCover } from "@/hooks/use-cover"
import { placeholderColor, TYPE_LABEL, type Item } from "@/lib/items"
import { cn } from "@/lib/utils"

/** Обложка 2:3; пока картинки нет — цветная заглушка с названием */
export function ItemCover({ item }: { item: Item }) {
  const url = useCover(item.id)
  const [loaded, setLoaded] = useState<string>("")
  const [failed, setFailed] = useState<string>("")
  const has = !!url && loaded === url

  return (
    <div
      className="relative aspect-[2/3] overflow-hidden rounded-md shadow-[0_1px_2px_#0002,0_6px_18px_-8px_#0004]"
      style={{ background: placeholderColor(item.ru + item.type) }}
    >
      {url && failed !== url && (
        <img
          src={url}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(url)}
          onError={() => setFailed(url)}
          className={cn("absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-400", has && "opacity-100")}
        />
      )}
      {!has && (
        <>
          <div className="absolute inset-0 flex flex-col justify-between px-3.5 pt-10 pb-4 text-white">
            <div>
              <div className="font-serif text-[17px] leading-[1.1] font-bold [overflow-wrap:break-word] hyphens-auto sm:text-[21px]">
                {item.ru}
              </div>
              {item.orig && item.orig !== item.ru && (
                <div className="mt-1.5 font-serif text-sm leading-tight font-medium italic opacity-80">{item.orig}</div>
              )}
            </div>
            <div className="text-xs opacity-85">{item.creator}</div>
          </div>
          <span className="absolute top-2 left-2 rounded bg-black/65 px-2 py-0.5 text-xs text-white backdrop-blur-sm">
            {TYPE_LABEL[item.type]}
          </span>
        </>
      )}
      {item.check && (
        <span
          className="absolute top-2 right-2 rounded bg-destructive px-1.5 py-0.5 text-xs text-white"
          title="Требует проверки"
        >
          ⚠
        </span>
      )}
    </div>
  )
}
