-- Названия подборок: одна строка на исходный пост из items.src.
-- Подборкой на сайте становится пост, из которого в items не меньше трёх записей.
-- Для поста без строки здесь сайт покажет запасное название «Подборка @аккаунт».
create table if not exists public.collections (
  post_url    text primary key,                 -- ссылка на пост, как во втором элементе items.src
  account     text not null,                    -- «@аккаунт», для удобства в Table Editor
  title       text not null,                    -- название подборки на сайте
  created_at  timestamptz not null default now()
);

alter table public.collections enable row level security;
drop policy if exists "public read" on public.collections;
create policy "public read" on public.collections for select to anon, authenticated using (true);

insert into public.collections (post_url, account, title) values
('https://www.instagram.com/reel/Db_Wv7oRLFX/','@smzv.pro','Кино по вайбу любимых музыкантов'),
('https://www.instagram.com/reel/DVfvSLijWj6/','@vepr1ncev','Мультфильмы, где кто-то из близких умирает'),
('https://www.instagram.com/reel/DQhSTs8DAt5/','@artemgeenko','Фильмы, запрещённые в России'),
('https://www.instagram.com/p/COpn3xpr44p/','@kulturnaya_mama','Книги о войне и детстве'),
('https://www.instagram.com/p/DXS9QC0EqIW/','@chipz.cinema','Фильмы, похожие на сны и воспоминания'),
('https://www.instagram.com/reel/DOd7xFrgb6_/','@daisyknit.ru','Уютное осеннее кино 90-х'),
('https://www.instagram.com/p/C-7Ggj9ixoe/','@mnogokniglv','Книги о феминизме и женской солидарности'),
('https://www.instagram.com/reel/Ddjxb2MsH3e/','@kuznetsdaria','Книги в пару к любимым мультсериалам'),
('https://www.instagram.com/p/DY-0l53mgsM/','@archived.dreams','Артхаус для развития креативности'),
('https://www.instagram.com/p/DPRuCbUjSTf/','@tanya.korend','Вдохновляющие фильмы и добрые сериалы'),
('https://www.instagram.com/p/DBquqCnBCsa/','@ru.sweden.se','Шведские детские книги на каникулы'),
('https://www.instagram.com/reel/DNsWPjvWOjn/','@grishem1','Книги о жизни старообрядцев'),
('https://www.instagram.com/p/CXvHbyRqW2Q/','@anna_buevi','Книги о кризисе 30 лет'),
('https://www.instagram.com/reel/DctY5srs3_v/','@kuznetsdaria','Осеннее чтение вместо тёмной академии'),
('https://www.instagram.com/p/CfOj48TrKSm/','@randomcoffeeru','Книги о самопознании и эмоциях'),
('https://www.instagram.com/reel/DH-wIgfI17i/','@llissttvva','Утешающие мультсериалы для взрослых'),
('https://www.instagram.com/p/CmEv3LvjnNQ/','@razovskaya_psy','Фильмы об отношениях, похожие на сеанс терапии'),
('https://www.instagram.com/reel/DR8BCbfDO9O/','@juliyatsuk','Необычные мультфильмы для просмотра с ребёнком'),
('https://www.instagram.com/reel/Dahi6Gps_dI/','@kinamelia_','Спокойное кино, похожее на поездку на природу'),
('https://www.instagram.com/reel/Dbqk9adtSek/','@kukuu.epta','Утешительная классика, когда жизнь давит'),
('https://www.instagram.com/reel/DbsrmKBNz7G/','@zykina_alena','Книги о близости и желании'),
('https://www.instagram.com/reel/Dc5ha5ytKtO/','@one_absurd_hero','Лучшие книги лета'),
('https://www.instagram.com/reel/Dg24YkoIT5M/','@otkrovenastandup','Классика глазами стендапа'),
('https://www.instagram.com/reel/DMXzYmdsYyS/','@loftdesigne','Сериалы из обзора и комментариев к нему'),
('https://www.instagram.com/reel/DS2CQ-BCMlL/','@llissttvva','Анимационные сериалы, которые называют шедеврами'),
('https://www.instagram.com/reel/DOLx5lijAi_/','@vdyxe.space','Аниме, меняющие взгляд на жизнь'),
('https://www.instagram.com/reel/DfkhgR3uWr8/','@pavesim','Что посмотреть перед третьей «Дюной»'),
('https://www.instagram.com/reel/DGnULYbts92/','@log_vino_va','Фильмы с вайбом «Питер FM»'),
('https://www.instagram.com/reel/DeetEwNRg0h/','@dimimoore','Фильмы из базы кадров screenmusings'),
('https://www.instagram.com/reel/DfKlL7xuFlm/','@pavesim','Тед Чан: рассказы и экранизации'),
('https://www.instagram.com/p/C4YMOPPxyqC/','@paperpaper_ru','Пьесы, которые помогают справляться с жизнью'),
('https://www.instagram.com/reel/Dak8mMMt35t/','@anna_shishkareva','Напряжённые триллеры для отпуска'),
('https://www.instagram.com/p/DBl3i9YMBku/','@achtopotv','Культовое российское кино 90-х'),
('https://www.instagram.com/reel/DdRpWNcMp04/','@kuznetsdaria','Подростковое фэнтези, которое спасало от тревоги'),
('https://www.instagram.com/p/Db_clXpit59/','@culturalisme','Разбор популярных книг и спорных фактов об авторах'),
('https://www.instagram.com/reel/DOJIjZEDLcN/','@mss_psy','Книги о травме и отношениях с родителями')
on conflict (post_url) do update set account = excluded.account, title = excluded.title;
