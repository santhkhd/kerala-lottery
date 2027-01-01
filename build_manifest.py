"""Regenerate data_bundle.json, result_manifest.json, search_index.json, sitemap.xml.

Single-file data model: all draws live in data_bundle.json
{"latest": "<filename>", "draws": {"<filename>": {...draw data...}}}.
Sources merged (newest wins per filename): existing data_bundle.json,
plus any note/*.json files if present (migration / update.py output).
"""
import json, os, re
from collections import Counter
from datetime import datetime, timezone
from xml.sax.saxutils import escape

# Absolute base for sitemap/canonical/OG URLs. Override via SITE_BASE_URL
# workflow var when a custom domain is connected.
BASE = os.environ.get("SITE_BASE_URL", "https://santhkhd.github.io/kerala-lottery").rstrip("/")

NAMES = {"BT": "Bhagyathara", "SS": "Sthree Sakthi", "DL": "Dhanalekshmi",
         "KN": "Karunya Plus", "SK": "Suvarna Keralam", "KR": "Karunya",
         "SM": "Samrudhi"}
ML_NAMES = {"BT": "ഭാഗ്യതാര", "SS": "സ്ത്രീശക്തി", "DL": "ധനലക്ഷ്മി",
            "KN": "കാരുണ്യ പ്ലസ്", "SK": "സുവർണ കേരളം", "KR": "കാരുണ്യ",
            "SM": "സമൃദ്ധി"}
BUMPER_CODES = {"BR", "VB", "MC", "MY", "RK"}
# slug, codes, display name, draw day (None for bumper)
CATEGORIES = [
    ("bhagyathara.html", ["BT"], "Bhagyathara", "Monday"),
    ("sthree-sakthi.html", ["SS"], "Sthree Sakthi", "Tuesday"),
    ("dhanalekshmi.html", ["DL"], "Dhanalekshmi", "Wednesday"),
    ("karunya-plus.html", ["KN"], "Karunya Plus", "Thursday"),
    ("suvarna-keralam.html", ["SK"], "Suvarna Keralam", "Friday"),
    ("karunya.html", ["KR"], "Karunya", "Saturday"),
    ("samrudhi.html", ["SM"], "Samrudhi", "Sunday"),
    ("bumper.html", sorted(BUMPER_CODES), "Bumper", None),
]
TIERS = ["1st_prize","consolation_prize","2nd_prize","3rd_prize","4th_prize",
         "5th_prize","6th_prize","7th_prize","8th_prize","9th_prize"]
FN_RE = re.compile(r"^([A-Z]{2,3})-(.+?)-(\d{4}-\d{2}-\d{2})\.json$")

def load_draws():
    draws = {}
    if os.path.exists("data_bundle.json"):
        try:
            draws.update(json.load(open("data_bundle.json", encoding="utf-8")).get("draws") or {})
        except Exception as e:
            print("warning: could not read data_bundle.json:", e)
    if os.path.isdir("note"):
        for fn in sorted(os.listdir("note")):
            if fn == "latest.json" or not fn.endswith(".json"):
                continue
            try:
                note_draw = json.load(open(os.path.join("note", fn), encoding="utf-8"))
            except Exception:
                continue
            # A live-partial note must never overwrite a complete bundle draw.
            existing = draws.get(fn) or {}
            if (note_draw.get("status") == "live-partial"
                    and existing and (existing.get("status") or "complete") == "complete"):
                continue
            draws[fn] = note_draw
    return draws

def fmt_inr(n):
    """Indian digit grouping, e.g. 10000000 -> 1,00,00,000."""
    s = str(int(n or 0))
    if len(s) <= 3:
        return s
    head, tail = s[:-3], s[-3:]
    parts = []
    while len(head) > 2:
        parts.insert(0, head[-2:]); head = head[:-2]
    if head:
        parts.insert(0, head)
    return ",".join(parts + [tail])

def fmt_date(iso, style="%d %b %Y"):
    try:
        return datetime.strptime(iso, "%Y-%m-%d").strftime(style)
    except Exception:
        return iso or ""

def draw_name(entry, data):
    if entry["code"] in NAMES:
        return NAMES[entry["code"]]
    name = (data or {}).get("lottery_name") or entry["code"]
    return name.title()

def first_prize(data):
    p = ((data or {}).get("prizes") or {}).get("1st_prize") or {}
    winners = p.get("winners") or []
    winner = re.sub(r"\(.*?\)", "", str(winners[0])).strip().upper() if winners else ""
    return winner, p.get("amount") or 0

def _chrome():
    """Reuse index.html header/subbar and footer/nav/script so generated
    category pages always match the site design system."""
    s = open("index.html", encoding="utf-8").read()
    head = re.search(r"<header.*?</header>\s*<div class=\"subbar\">.*?</div>",
                     s, re.S)
    foot = re.search(r"<footer>.*</html>\s*$", s, re.S)
    if not head or not foot:
        raise ValueError("index.html chrome not found")
    return head.group(0), foot.group(0)

def _category_page(slug, codes, name, day, manifest, draws, chrome):
    header, footer = chrome
    entries = [m for m in manifest if m["code"] in codes][:15]
    ml = ML_NAMES.get(codes[0], "") if day else "ബമ്പർ"
    if day:
        title = f"{name} Lottery Result – {day} Draw Winning Numbers &amp; Old Results"
        desc = (f"{name} ({codes[0]}) Kerala lottery result every {day}: live 3:00 PM draw, "
                f"1st prize ₹1 crore, full winning numbers, ticket checker and previous {name} results.")
        intro = (f"The {name} ({ml}) draw is held every {day} at 3:00 PM IST at Gorky Bhavan, "
                 f"Thiruvananthapuram. A ₹50 paper ticket can win the ₹1 crore first prize. "
                 f"Full winning numbers from 1st prize to 9th prize appear here soon after the "
                 f"draw, and you can check any ticket number free on the search page.")
        facts = (f"<div class=\"fact\"><b>Draw day</b><span>Every {day}</span></div>"
                 f"<div class=\"fact\"><b>Draw time</b><span>3:00 PM IST</span></div>"
                 f"<div class=\"fact\"><b>Ticket</b><span>₹50 paper ticket. No online sale.</span></div>"
                 f"<div class=\"fact\"><b>1st Prize</b><span>₹1,00,00,000 (₹1 crore)</span></div>")
    else:
        title = "Kerala Bumper Lottery Results – Vishu, Onam, Christmas &amp; Other Bumpers"
        desc = ("Kerala bumper lottery results: seasonal bumper draws with the biggest jackpots, "
                "full winning numbers, ticket checker and previous bumper results.")
        intro = ("Kerala's seasonal bumper lotteries — Vishu, Monsoon, Thiruvonam (Onam), Pooja, "
                 "Christmas and Summer — carry jackpots far bigger than the weekly draws. "
                 "Bumper draws are held at 3:00 PM IST at Gorky Bhavan, Thiruvananthapuram, "
                 "and full winning numbers appear here soon after each draw.")
        facts = ("<div class=\"fact\"><b>Draws</b><span>6 seasonal bumpers a year</span></div>"
                 "<div class=\"fact\"><b>Draw time</b><span>3:00 PM IST</span></div>"
                 "<div class=\"fact\"><b>Ticket</b><span>Paper ticket only. No online sale.</span></div>"
                 "<div class=\"fact\"><b>Jackpot</b><span>Crores of rupees, varies by bumper</span></div>")
    rows = []
    for m in entries:
        winner, amount = first_prize(draws.get(m["filename"]))
        label = f"{draw_name(m, draws.get(m['filename']))} {m['code']}-{m['draw_number']}"
        prize = f" – 1st Prize ₹{fmt_inr(amount)}: <b>{escape(winner)}</b>" if winner else ""
        rows.append(f"<li><a href=\"result.html?file={m['filename']}\">{escape(label)} "
                    f"Result {fmt_date(m['date'])}</a>{prize}</li>")
    others = " · ".join(
        f"<a href=\"{s}\">{n}</a>" for s, _, n, _ in CATEGORIES if s != slug)
    url = f"{BASE}/{slug}"
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0c4a6e">
<title>{title}</title><meta name="description" content="{escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{escape(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}/og-image.png"><meta name="twitter:image" content="{BASE}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="style.css"><link rel="manifest" href="manifest.json"><link rel="icon" href="icon-192.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
</head>
<body data-page="category">
{header}
<main>
<p><a href="index.html">← Kerala Lottery Result Today</a></p>
<section class="card seointro"><h1 class="seoh1">{name} Lottery Result{(' (' + ml + ')') if ml else ''}</h1>
<p class="muted">{intro}</p>
<p class="catlinks"><a href="search.html">Check your ticket</a> · <a href="live.html">Watch live draw status</a> · <a href="index.html">Today's result</a></p></section>
<section class="card"><h2>{name} Draw Facts</h2><div class="facts">{facts}</div></section>
<section class="card"><h2>Recent {name} Results</h2>
<ul class="resultlist">{''.join(rows) if rows else '<li>No results saved yet.</li>'}</ul></section>
<section class="card"><h2>Other Kerala Lotteries</h2><p class="catlinks">{others}</p></section>
</main>
{footer}"""

def seo_update(manifest, draws):
    """Refresh index.html title/meta/latest block + category pages.
    Fail-safe: any error leaves existing pages untouched and never
    breaks the data update."""
    try:
        if not manifest:
            print("seo: no draws, skipping")
            return
        latest = manifest[0]
        data = draws.get(latest["filename"]) or {}
        name = draw_name(latest, data)
        code = f"{latest['code']}-{latest['draw_number']}"
        winner, amount = first_prize(data)
        if not winner:
            print("seo: latest draw has no 1st prize yet, skipping index rewrite")
        else:
            date_long = fmt_date(latest["date"])
            date_dot = fmt_date(latest["date"], "%d.%m.%Y")
            title = f"{name} {code} Result {date_dot} | Kerala Lottery Result Today"
            desc = (f"Kerala lottery result today: {name} {code} ({date_long}) 1st prize "
                    f"₹{fmt_inr(amount)} winning number {winner}. Live 3:00 PM draw, full "
                    f"winning numbers 1st to 9th prize and free ticket checker.")
            block = (f"<!--SEO-LATEST-START--><p class=\"muted\"><strong>Latest result:</strong> "
                     f"{escape(name)} {escape(code)} ({date_long}) – 1st Prize "
                     f"₹{fmt_inr(amount)}: <a href=\"result.html?file={latest['filename']}\">"
                     f"<b>{escape(winner)}</b></a>. "
                     f"<a href=\"result.html?file={latest['filename']}\">See full winning numbers</a> "
                     f"or check your ticket above.</p><!--SEO-LATEST-END-->")
            s = open("index.html", encoding="utf-8").read()
            if "<!--SEO-LATEST-START-->" not in s:
                print("seo: index markers missing, skipping index rewrite")
            else:
                s = re.sub(r"<title>.*?</title>",
                           f"<title>{escape(title)}</title>", s, count=1, flags=re.S)
                s = re.sub(r'(<meta name="description" content=")[^"]*(")',
                           lambda m: m.group(1) + escape(desc) + m.group(2), s, count=1)
                s = re.sub(r'(<meta property="og:title" content=")[^"]*(")',
                           lambda m: m.group(1) + escape(title) + m.group(2), s, count=1)
                s = re.sub(r'(<meta property="og:description" content=")[^"]*(")',
                           lambda m: m.group(1) + escape(desc) + m.group(2), s, count=1)
                s = re.sub(r"<!--SEO-LATEST-START-->.*?<!--SEO-LATEST-END-->",
                           lambda m: block, s, count=1, flags=re.S)
                open("index.html", "w", encoding="utf-8").write(s)
                print(f"seo: index updated for {code}")
        chrome = _chrome()
        for slug, codes, cname, day in CATEGORIES:
            page = _category_page(slug, codes, cname, day, manifest, draws, chrome)
            open(slug, "w", encoding="utf-8").write(page)
        print(f"seo: {len(CATEGORIES)} category pages generated")
    except Exception as e:  # never break the result updater
        print("seo: skipped due to error:", e)

def stats_update(manifest, draws):
    """Write small stats.json + history_index.json for app/statistics.
    Fail-safe: any error is logged and never breaks latest/bundle/SEO."""
    try:
        last4, last4_last = Counter(), {}
        full6, full6_last = Counter(), {}
        digit_all, digit_first, series = Counter(), Counter(), Counter()
        for m in reversed(manifest):  # oldest->newest, last_seen ends newest
            data = draws.get(m["filename"]) or {}
            code = f"{m['code']}-{m['draw_number']}"
            for tier in TIERS:
                pr = (data.get("prizes") or {}).get(tier) or {}
                for w in pr.get("winners") or []:
                    c = re.sub(r"\(.*?\)", "", str(w)).strip().upper()
                    digits = re.sub(r"\D", "", c)
                    sm = re.match(r"^([A-Z]{2})\s?(\d{6})$", c)
                    if sm:
                        series[sm.group(1)] += 1
                        full6[sm.group(2)] += 1
                        full6_last[sm.group(2)] = (code, m["date"])
                    if len(digits) >= 4:
                        n4 = digits[-4:]
                        last4[n4] += 1
                        last4_last[n4] = (code, m["date"])
                        digit_all[digits[-1]] += 1
                        if tier == "1st_prize":
                            digit_first[digits[-1]] += 1
        repeated = [{"number": n, "count": c, "last_draw": last4_last[n][0],
                     "last_date": last4_last[n][1]}
                    for n, c in last4.most_common(50)]
        latest = manifest[0] if manifest else {}
        stats = {
            "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "latest_draw": (f"{latest.get('code','')}-{latest.get('draw_number','')}"
                            if latest else None),
            "latest_date": latest.get("date"),
            "total_draws": len(manifest),
            "disclaimer": ("Past results only, for entertainment. Statistics do not "
                           "predict future winning numbers. Verify with the official "
                           "Gazette before claiming."),
            "notes": ("repeated_numbers/hot/cold count last-4-digits across all prize "
                      "tiers; last_digit_frequency_all counts all winners, "
                      "last_digit_frequency_first counts 1st prize only; "
                      "series_frequency counts 2-letter ticket series."),
            "repeated_numbers": repeated,
            "repeated_full_numbers": [
                {"number": n, "count": c, "last_draw": full6_last[n][0],
                 "last_date": full6_last[n][1]}
                for n, c in full6.most_common(20) if c > 1],
            "hot_numbers": repeated[:20],
            "cold_numbers": [
                {"number": n, "count": c, "last_draw": last4_last[n][0],
                 "last_date": last4_last[n][1]}
                for n, c in sorted(last4.items(), key=lambda x: (x[1], x[0]))[:20]],
            "last_digit_frequency_all": {d: digit_all.get(d, 0) for d in "0123456789"},
            "last_digit_frequency_first": {d: digit_first.get(d, 0) for d in "0123456789"},
            "series_frequency": dict(series.most_common()),
            "recent_first_prizes": [
                {"code": f"{m['code']}-{m['draw_number']}", "date": m["date"],
                 "number": first_prize(draws.get(m["filename"]))[0]}
                for m in manifest[:30]],
        }
        history = [{"file": m["filename"],
                    "code": f"{m['code']}-{m['draw_number']}",
                    "name": draw_name(m, draws.get(m["filename"])),
                    "date": m["date"]} for m in manifest]
        json.dump(stats, open("stats.json", "w", encoding="utf-8"),
                  separators=(",", ":"), ensure_ascii=False)
        json.dump(history, open("history_index.json", "w", encoding="utf-8"),
                  separators=(",", ":"), ensure_ascii=False)
        print(f"stats: stats.json + history_index.json for {len(manifest)} draws")
    except Exception as e:  # never break the result updater
        print("stats: skipped due to error:", e)


def main():
    draws = load_draws()
    manifest, index = [], {}
    for fn in sorted(draws):
        m = FN_RE.match(fn)
        if not m:
            continue
        manifest.append({"code": m.group(1), "draw_number": m.group(2),
                         "date": m.group(3), "filename": fn,
                         "status": (draws[fn].get("status") or "complete")})
        data = draws[fn]
        for tier in TIERS:
            p = (data.get("prizes") or {}).get(tier) or {}
            for w in p.get("winners") or []:
                clean = re.sub(r"\(.*?\)", "", str(w)).strip().upper()
                digits = re.sub(r"\D", "", clean)
                keys = set()
                if re.match(r"^[A-Z]{2}\s?\d{6}$", clean):
                    keys.add(clean.replace(" ", ""))
                if len(digits) >= 6:
                    keys.add(digits[-6:])
                if len(digits) >= 4:
                    keys.add(digits[-4:])
                for k in keys:
                    index.setdefault(k, []).append([fn, TIERS.index(tier)])
    manifest = sorted({m["filename"]: m for m in manifest}.values(),
                      key=lambda x: x["date"], reverse=True)
    order = {m["filename"]: i for i, m in enumerate(manifest)}
    for k in index:
        seen, uniq = set(), []
        for hit in sorted(index[k], key=lambda h: order.get(h[0], 9999)):
            t = tuple(hit)
            if t not in seen:
                seen.add(t); uniq.append(hit)
        index[k] = uniq[:40]
    # bundle: only manifest draws, newest first insertion order, compact
    bundle = {"latest": manifest[0]["filename"] if manifest else None,
              "draws": {m["filename"]: draws[m["filename"]] for m in manifest}}
    json.dump(bundle, open("data_bundle.json", "w", encoding="utf-8"),
              separators=(",", ":"), ensure_ascii=False)
    # Small fast file for homepage/Live: newest draw + recent list only,
    # so visitors do not download the full multi-MB bundle for the result.
    latest_fn = bundle["latest"]
    latest = {"latest": latest_fn,
              "draws": {latest_fn: draws[latest_fn]} if latest_fn else {},
              "recent": manifest[:30]}
    json.dump(latest, open("latest.json", "w", encoding="utf-8"),
              separators=(",", ":"), ensure_ascii=False)
    json.dump(manifest, open("result_manifest.json", "w"), indent=1)
    compact = {k: [[order[h[0]], h[1]] for h in v] for k, v in index.items()}
    json.dump(compact, open("search_index.json", "w"), separators=(",", ":"))
    pages = ["", "live.html", "search.html", "downloads.html", "stats.html", "lucky.html"]
    pages += [slug for slug, _, _, _ in CATEGORIES]
    urls = [(f"{BASE}/{p}", None) for p in pages]
    urls += [(f"{BASE}/result.html?file={m['filename']}", m["date"]) for m in manifest]
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, lastmod in urls:
        out.append(f"  <url><loc>{escape(loc)}</loc>" +
                   (f"<lastmod>{lastmod}</lastmod>" if lastmod else "") + "</url>")
    out.append("</urlset>")
    open("sitemap.xml", "w").write("\n".join(out) + "\n")
    print(f"bundle {len(bundle['draws'])} draws (latest {bundle['latest']}), "
          f"manifest {len(manifest)}, search keys {len(index)}, sitemap {len(urls)} URLs")
    seo_update(manifest, draws)
    stats_update(manifest, draws)

if __name__ == "__main__":
    main()
