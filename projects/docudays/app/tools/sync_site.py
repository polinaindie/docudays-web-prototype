#!/usr/bin/env python3
"""Поля сторінок фільмів з docudays.ua/catalogue/films → Core/FilmSite.swift + постери в Resources/Posters.xcassets.

Еталон полів — сторінка фільму на сайті фестивалю (рішення Docudays). Беремо лише фільми, що є в
`Mock.films` (Core/Models.swift). Службові поля каталогу (статус виробництва, фінансування, контактна
особа, території продажів) — не для глядача, пропускаємо.

    python3 -I tools/sync_site.py          # з теки app/
"""
import html as H, json, os, re, shutil, subprocess, sys, tempfile

SITE = "https://docudays.ua"
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Docudays.swiftpm")
OUT_SWIFT = os.path.join(APP, "Core", "FilmSite.swift")
OUT_ASSETS = os.path.join(APP, "Resources", "Posters.xcassets")


def get(url):
    return subprocess.run(["curl", "-sfL", url], check=True, capture_output=True).stdout


def clean(s):
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    s = H.unescape(s).replace("\xa0", " ").replace("&#32", " ")
    return re.sub(r"[ \t]+", " ", s).strip()


def norm(title):
    # На сайті «Kоролеви радості» з латинською K; апострофи бувають різні.
    return title.replace("K", "К").replace("’", "'").strip()


def film_ids():
    ids, page = [], 1
    while True:
        url = f"{SITE}/catalogue/films/" + (f"page{page}/" if page > 1 else "")
        found = re.findall(r'href="/catalogue/films/(\d+)/"', get(url).decode())
        new = [i for i in dict.fromkeys(found) if i not in ids]
        if not new:
            return ids
        ids += new
        page += 1


def parse(id_, t):
    f = {"pageID": int(id_), "title": clean(re.search(r'<h2 class="movie-title">(.*?)</h2>', t, re.S).group(1))}
    front = re.search(r'<div class="catalog_front2">(.*?)<div class="panel long-panel', t, re.S).group(1)
    f["tags"] = [clean(x).lstrip("#").replace("_", " ") for x in re.findall(r'<a href="/catalogue/films/\?topic=[^"]*">(.*?)</a>', front)]
    info = {clean(k): clean(v) for k, v in re.findall(r'<div class="movie-info">(.*?)</div>\s*<div class="movie-data">(.*?)</div>', front, re.S)}
    f["status"] = info.get("Статус виробництва", "")
    m = re.search(r'<a href="([^"]*)" class="catalog-film__web_site"', front)
    f["web"] = m.group(1) if m else None
    lp = re.search(r'catalog-long-panel">(.*?)<a href="" target="_blank" class="submit_href', t, re.S).group(1)
    m = re.match(r'\s*<img src="([^"]+)"', lp)
    f["img"] = m.group(1) if m else None
    news = re.search(r'<div class="p20 news">(.*?)</div>\s*<div class="label">', lp, re.S)
    news = news.group(1) if news else ""
    m = re.search(r'<p class="blockquote__small">(.*?)</p>', news, re.S)
    f["logline"] = clean(m.group(1)) if m else ""
    rest = re.sub(r'<p class="blockquote__small">.*?</p>', "", news, flags=re.S)
    f["synopsis"] = [p for p in (clean(x) for x in re.findall(r"<p[^>]*>(.*?)</p>", rest, re.S)) if p]
    f["team"] = [[s.strip() for s in clean(x).split(":", 1)] for x in re.findall(r'<div class="data-team">(.*?)</div>', lp, re.S)]
    labels = {}
    for k, v in re.findall(r'<div class="label">([^<]*)</div>\s*<div class="data">(.*?)</div>\s*(?=<div class="label">|<div class="catalog-film__thumb-wrap">|$)', lp, re.S):
        labels[clean(k).rstrip(":")] = [clean(x) for x in re.findall(r'<div class="data">(.*?)</div>', f'<div class="data">{v}</div>', re.S)]
    f["production"] = [re.sub(r":\s*", ": ", x) for x in labels.get("Виробництво", [])]
    f["distribution"] = [x for x in labels.get("Дистриб'юція", []) if not x.startswith("Терит")]
    f["festivals"] = " ".join(labels.get("Фестивалі", [])).strip()
    return f


def swift(s):
    out = json.dumps(s, ensure_ascii=False)
    assert "\\u" not in out, s
    return out


def main():
    models = open(os.path.join(APP, "Core", "Models.swift"), encoding="utf-8").read()
    wanted = {norm(t): t for t in re.findall(r'Film\(id: "(.*?)"', models)}
    films = {}
    for id_ in film_ids():
        f = parse(id_, get(f"{SITE}/catalogue/films/{id_}/").decode())
        if norm(f["title"]) in wanted:
            films[wanted[norm(f["title"])]] = f
    missing = sorted(set(wanted.values()) - set(films))
    if missing:
        sys.exit(f"Не знайдено на сайті: {missing}")

    # Постери: перше зображення сторінки (його ж сайт показує на картці каталогу), JPEG 700×460.
    shutil.rmtree(OUT_ASSETS, ignore_errors=True)
    os.makedirs(OUT_ASSETS)
    json.dump({"info": {"author": "xcode", "version": 1}}, open(os.path.join(OUT_ASSETS, "Contents.json"), "w"))
    with tempfile.TemporaryDirectory() as tmp:
        for f in films.values():
            name = f"poster-{f['pageID']}"
            raw = os.path.join(tmp, name)
            open(raw, "wb").write(get(SITE + f["img"]))
            d = os.path.join(OUT_ASSETS, f"{name}.imageset")
            os.makedirs(d)
            subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "72", raw, "--out", os.path.join(d, f"{name}.jpg")],
                           check=True, capture_output=True)
            json.dump({"images": [{"idiom": "universal", "filename": f"{name}.jpg"}], "info": {"author": "xcode", "version": 1}},
                      open(os.path.join(d, "Contents.json"), "w"))

    lines = [
        "// Згенеровано tools/sync_site.py з docudays.ua/catalogue/films — не редагуйте вручну.",
        "// Еталон полів — сторінка фільму на сайті фестивалю. Постери — Resources/Posters.xcassets.",
        "",
        "extension FilmSite {",
        "    static let byFilmID: [String: FilmSite] = [",
    ]
    for fid, f in sorted(films.items()):
        team = ", ".join(f"Credit({swift(r)}, {swift(n)})" for r, n in f["team"])
        lines += [
            f"        {swift(fid)}: FilmSite(",
            f"            pageID: {f['pageID']},",
            f"            tags: {swift(f['tags'])},",
            f"            logline: {swift(f['logline'])},",
            f"            synopsis: {swift(f['synopsis'])},",
            f"            team: [{team}],",
            f"            production: {swift(f['production'])},",
            f"            distribution: {swift(f['distribution'])},",
            f"            festivals: {swift(f['festivals'])},",
            f"            web: {swift(f['web']) if f['web'] else 'nil'}),",
        ]
    lines += ["    ]", "}", ""]
    open(OUT_SWIFT, "w", encoding="utf-8").write("\n".join(lines))
    print(f"{len(films)} фільмів → {os.path.relpath(OUT_SWIFT)}, постери → {os.path.relpath(OUT_ASSETS)}")


if __name__ == "__main__":
    main()
