"""Пересобирает supabase/seed.sql из supabase/items.json.
Запуск: python3 scripts/build_seed.py [--ids 1,2,3 > out.sql]"""
import json, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
items = json.load(open(root / 'supabase/items.json'))

def q(v):
    if v is None or v == '':
        return 'null'
    return "'" + str(v).replace("'", "''") + "'"

def arr(a):
    if not a:
        return "'{}'::text[]"
    return 'array[' + ','.join(q(x) for x in a) + ']::text[]'

def row(x):
    return (f"({x['id']},{q(x['type'])},{q(x['ru'])},{q(x['orig'])},{q(x['creator'])},{q(x['year'])},"
            f"{x['ys'] if x['ys'] is not None else 'null'},{arr(x['genres'])},{arr(x['countries'])},{q(x['desc'])},"
            f"{q(json.dumps(x['src'], ensure_ascii=False))}::jsonb,{q(x['acc'])},{q(x['shot'])},"
            f"{'true' if x['mention'] else 'false'},{'true' if x['check'] else 'false'},{q(x['wiki'])})")

HEAD = "insert into public.items (id,type,ru,orig,creator,year,ys,genres,countries,descr,src,acc,shot,mention,needs_check,wiki) values\n"
TAIL = ("\non conflict (id) do update set type=excluded.type,ru=excluded.ru,orig=excluded.orig,creator=excluded.creator,"
        "year=excluded.year,ys=excluded.ys,genres=excluded.genres,countries=excluded.countries,descr=excluded.descr,"
        "src=excluded.src,acc=excluded.acc,shot=excluded.shot,mention=excluded.mention,needs_check=excluded.needs_check,"
        "wiki=excluded.wiki;\n")

def build(sel):
    out = []
    for i in range(0, len(sel), 200):
        out.append(HEAD + ',\n'.join(row(x) for x in sel[i:i+200]) + TAIL)
    return '\n'.join(out)

if '--ids' in sys.argv:
    ids = set(int(v) for v in sys.argv[sys.argv.index('--ids') + 1].split(','))
    print(build([x for x in items if x['id'] in ids]))
else:
    sql = f"-- Начальные данные: {len(items)} записей. Повторный запуск обновит существующие строки.\n\n" + build(items)
    (root / 'supabase/seed.sql').write_text(sql)
    print('seed.sql:', len(items))
