"""Regenerate data_bundle.json, result_manifest.json, search_index.json, sitemap.xml.

Single-file data model: all draws live in data_bundle.json
{"latest": "<filename>", "draws": {"<filename>": {...draw data...}}}.
Sources merged (newest wins per filename): existing data_bundle.json,
plus any note/*.json files if present (migration / update.py output).
"""
import json, os, re
from xml.sax.saxutils import escape

BASE = os.environ.get("SITE_BASE_URL", "").rstrip("/")  # set in workflow vars if custom domain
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
    json.dump(manifest, open("result_manifest.json", "w"), indent=1)
    compact = {k: [[order[h[0]], h[1]] for h in v] for k, v in index.items()}
    json.dump(compact, open("search_index.json", "w"), separators=(",", ":"))
    pages = ["", "live.html", "search.html", "downloads.html", "stats.html", "lucky.html"]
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

if __name__ == "__main__":
    main()
