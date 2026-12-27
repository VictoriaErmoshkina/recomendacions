# Сохранённое: фильмы, сериалы, книги, подкасты

Каталог рекомендаций из сохранённого в Instagram и скринов: плитка с обложками, фильтры по типу, жанру, стране и аккаунту, сортировка, мобильная вёрстка.

## Архитектура

```
GitHub ──► GitHub Pages (статичный public/, деплой через Actions)
            (или Docker: nginx — Railway / любой хостинг)
                    │  отдаёт страницу
                    ▼
                 Браузер ──► Supabase (таблица items, REST, только чтение)
                    └──────► Википедия / Open Library (поиск обложек)
```

- **Фронт** — один файл `public/index.html`, без сборки и фреймворков.
- **Данные** — таблица `items` в Supabase. Фронт читает её через REST API с публичным `anon`-ключом. Запись разрешена только из дашборда Supabase (RLS: всем только `select`).
- **Конфиг** — при старте контейнера скрипт `docker/40-config-js.sh` пишет `config.js` из переменных `SUPABASE_URL` и `SUPABASE_ANON_KEY`. Для GitHub Pages `public/config.js` лежит в репозитории: anon-ключ публичный и даёт только чтение.
- **Обложки** ищутся в браузере и кешируются в `localStorage`. Чтобы задать обложку вручную, заполните поле `cover_url`.

## Структура

```
public/index.html            страница
public/config.js             заглушка для локального запуска (в .gitignore)
supabase/schema.sql          таблица, индексы, RLS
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

## Запуск

### 1. Supabase
1. Создайте проект на [supabase.com](https://supabase.com) (регион — Frankfurt, ближе всего к Риге).
2. **SQL Editor** → выполните `supabase/schema.sql`, затем `supabase/seed.sql`.
3. **Project Settings → API**: скопируйте `Project URL` и ключ `anon public`.

> На бесплатном плане проект засыпает после недели без активности. Разбудить его можно кнопкой **Resume project** в дашборде.

### 2. Локально в Docker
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
Workflow `.github/workflows/pages.yml` публикует папку `public/` при каждом пуше в `main`.
Адрес: https://victoriaermoshkina.github.io/recomendacions/

### 5. Railway (запасной вариант, нужен платный план)
1. [railway.com](https://railway.com) → **New Project → Deploy from GitHub repo** → выберите репозиторий. Railway найдёт `Dockerfile` по `railway.json`.
2. **Variables**: добавьте `SUPABASE_URL` и `SUPABASE_ANON_KEY`.
3. **Settings → Networking → Generate Domain** — получите публичный адрес.

После пробного периода Railway требует план Hobby (около $5/мес).

## Как добавлять записи
Через **Table Editor** в Supabase: новая строка в `items` сразу появится на сайте, пересобирать ничего не нужно.
