# Рекомендасьоны: фильмы, сериалы, книги, подкасты

Каталог рекомендаций из сохранённого в Instagram и скринов. Два раздела: **подборки** — каждый сохранённый пост, из которого в каталоге не меньше трёх записей, и **лента всех рекомендаций** с фильтрами по типу, жанру, стране и аккаунту и сортировкой. Тёмная тема, мобильная вёрстка.

## Архитектура

```
GitHub ──► GitHub Pages (сборка Vite → dist/, деплой через Actions)
            (или Docker: nginx — Railway / любой хостинг)
                    │  отдаёт страницу
                    ▼
                 Браузер ──► Supabase (таблица items, REST, только чтение)
                    └──────► Википедия / Open Library (поиск обложек)
```

- **Фронт** — React 19 + TypeScript + Vite, стили на Tailwind CSS 4, компоненты [shadcn/ui](https://ui.shadcn.com) (Radix). Тёмная тема включается по системной настройке.
- **Данные** — таблица `items` в Supabase. Фронт читает её через REST API с публичным `anon`-ключом. Запись разрешена только из дашборда Supabase (RLS: всем только `select`).
- **Конфиг** — при старте контейнера скрипт `docker/40-config-js.sh` пишет `config.js` из переменных `SUPABASE_URL` и `SUPABASE_ANON_KEY`. Он не попадает в бандл и читается в рантайме, поэтому один и тот же образ работает с любым проектом Supabase. Для GitHub Pages `public/config.js` лежит в репозитории: anon-ключ публичный и даёт только чтение.
- **Обложки** ищутся в браузере и кешируются в `localStorage`. Чтобы задать обложку вручную, заполните поле `cover_url`.

## Структура

```
index.html                   точка входа Vite
src/App.tsx                  страница: подборка дня, статистика, подборки, лента
src/components/              шапка, подборки (карточка, открытая подборка), лента, фильтры, карточка, постер
src/components/ui/           компоненты shadcn/ui (добавлять: npx shadcn@latest add <имя>)
src/lib/items.ts             типы записи, нормализация строки из Supabase
src/lib/filters.ts           фильтры и сортировки (чистые функции)
src/lib/collections.ts       группировка записей в подборки по исходному посту
src/lib/covers.ts            поиск обложек и кэш в localStorage
src/lib/api.ts, config.ts    чтение таблицы items, конфиг из config.js / VITE_*
src/hooks/                   useCatalog, useFilters (сохраняются в localStorage), useOpenCollection (#c=… в адресе), useCover
public/config.js             публичный конфиг для GitHub Pages
supabase/schema.sql          таблица items, индексы, RLS
supabase/collections.sql     таблица названий подборок + названия для 36 постов
supabase/seed.sql            931 запись (можно запускать повторно)
supabase/items.json          те же данные в JSON — резервная копия
docker/default.conf.template nginx, слушает $PORT
docker/40-config-js.sh       генерация config.js из env
Dockerfile, railway.json, .env.example
```

## Таблица `items`

| Поле | Тип | Что это |
|---|---|---|
| id | integer, PK | |
| type | text | `film`, `series`, `book`, `show` |
| ru / orig | text | русское и оригинальное название |
| creator | text | режиссёр / автор |
| year / ys | text / integer | год для показа и для сортировки |
| genres, countries | text[] | жанры, страны |
| descr | text | описание |
| src | jsonb | `[["@аккаунт","ссылка на пост"], …]` |
| acc, shot | text | аккаунт и путь к скрину, если источник — скрин |
| mention, needs_check | boolean | проходящее упоминание, «требует проверки» |
| wiki, cover_url | text | подсказка для поиска обложки, ручная обложка |

## Подборки

Подборки не хранятся отдельно: сайт собирает их сам, группируя записи `items` по ссылке на пост (второй элемент каждой пары в `src`). Подборкой становится пост, из которого в каталоге не меньше трёх записей (`MIN_COLLECTION_SIZE` в `src/lib/collections.ts`). Новая запись со ссылкой на уже известный пост сама попадает в его подборку.

В Supabase хранятся только названия — в таблице `collections`:

| Поле | Тип | Что это |
|---|---|---|
| post_url | text, PK | ссылка на пост, точно как в `items.src` |
| account | text | «@аккаунт», для удобства |
| title | text | название подборки на сайте |

Если строки для поста нет, название берётся из первого предложения самого частого описания среди его записей. Открытая подборка отражается в адресе: `…/#c=Db_Wv7oRLFX` — такой ссылкой можно поделиться.

## Запуск

### 1. Supabase
1. Создайте проект на [supabase.com](https://supabase.com) (регион — Frankfurt, ближе всего к Риге).
2. **SQL Editor** → выполните `supabase/schema.sql`, затем `supabase/seed.sql` и `supabase/collections.sql`.
3. **Project Settings → API**: скопируйте `Project URL` и ключ `anon public`.

> На бесплатном плане проект засыпает после недели без активности. Разбудить его можно кнопкой **Resume project** в дашборде.

### 2. Локальная разработка
```bash
npm install
npm run dev       # http://localhost:5173, данные берутся из public/config.js
npm run build     # проверка типов и сборка в dist/
npm run lint
```
Чтобы указать другой проект Supabase, не трогая `public/config.js`, очистите в нём значения и задайте `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY` в `.env.local`.

### 2а. Локально в Docker
```bash
cp .env.example .env   # вставьте URL и anon-ключ
docker build -t saved-library .
docker run --rm -p 8080:8080 --env-file .env saved-library
# открыть http://localhost:8080
```

### 3. GitHub
```bash
git init && git add . && git commit -m "Каталог сохранённого"
git branch -M main
git remote add origin https://github.com/<логин>/saved-library.git
git push -u origin main
```

### 4. GitHub Pages (используется сейчас)
Workflow `.github/workflows/pages.yml` собирает проект (`npm ci && npm run build`) и публикует `dist/` при каждом пуше в `main`. Пути в сборке относительные (`base: './'`), поэтому сайт работает в подкаталоге `/recomendacions/`.
Адрес: https://victoriaermoshkina.github.io/recomendacions/

### 5. Railway (запасной вариант, нужен платный план)
1. [railway.com](https://railway.com) → **New Project → Deploy from GitHub repo** → выберите репозиторий. Railway найдёт `Dockerfile` по `railway.json`.
2. **Variables**: добавьте `SUPABASE_URL` и `SUPABASE_ANON_KEY`.
3. **Settings → Networking → Generate Domain** — получите публичный адрес.

После пробного периода Railway требует план Hobby (около $5/мес).

## Как добавлять записи
Через **Table Editor** в Supabase: новая строка в `items` сразу появится на сайте, пересобирать ничего не нужно. Чтобы назвать новую подборку, добавьте строку в `collections` со ссылкой на пост.
