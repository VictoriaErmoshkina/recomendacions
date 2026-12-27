-- Каталог сохранённого: фильмы, сериалы, книги, шоу/подкасты
create table if not exists public.items (
  id           integer primary key,
  type         text    not null check (type in ('film','series','book','show')),
  ru           text    not null,              -- официальное русское название
  orig         text,                          -- название на языке оригинала
  creator      text,                          -- режиссёр / автор / создатель
  year         text,                          -- как показывать: «1995», «2019–2023», «XII в.»
  ys           integer,                       -- год для сортировки (может быть null)
  genres       text[]  not null default '{}',
  countries    text[]  not null default '{}',
  descr        text,                          -- короткое описание из источника
  src          jsonb   not null default '[]', -- [[«@аккаунт», «ссылка на пост»], …]
  acc          text,                          -- аккаунт со скрина, если ссылки нет
  shot         text,                          -- путь к скрину: «Книги/IMG_5044»
  mention      boolean not null default false,-- проходящее упоминание
  needs_check  boolean not null default false,-- в исходнике помечено «требует проверки»
  wiki         text,                          -- подсказка для поиска обложки: «en:Aftersun»
  cover_url    text,                          -- ручная обложка (перекрывает автопоиск)
  created_at   timestamptz not null default now()
);

create index if not exists items_type_idx      on public.items (type);
create index if not exists items_ys_idx        on public.items (ys);
create index if not exists items_genres_idx    on public.items using gin (genres);
create index if not exists items_countries_idx on public.items using gin (countries);

-- Чтение открыто всем (anon key во фронте), запись — только через service_role / дашборд
alter table public.items enable row level security;
drop policy if exists "public read" on public.items;
create policy "public read" on public.items for select to anon, authenticated using (true);
