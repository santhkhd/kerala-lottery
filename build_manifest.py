"""Regenerate result_manifest.json, search_index.json and sitemap.xml from note/*.json."""
import json, os, re
from datetime import datetime
from xml.sax.saxutils import escape

BASE = os.environ.get("SITE_BASE_URL", "").rstrip("/")  # set in workflow vars if custom domain
TIERS = ["1st_prize","consolation_prize","2nd_prize","3rd_prize","4th_prize",
         "5th_prize","6th_prize","7th_prize","8th_prize","9th_prize"]

def main():
    manifest, index = [], {}
    for fn in sorted(os.listdir("note")):
        m = re.match(r"^([A-Z]{2,3})-(.+?)-(\d{4}-\d{2}-\d{2})\.json$", fn)
        if not m:
            continue
        manifest.append({"code": m.group(1), "draw_number": m.group(2),
                         "date": m.group(3), "filename": fn})
        try:
            data = json.load(open(os.path.join("note", fn), encoding="utf-8"))
        except Exception:
            continue
        for tier in TIERS:
            p = (data.get("prizes") or {}).get(tier) or {}
            label = p.get("label") or tier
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
    # dedupe manifest by filename, newest first
    manifest = sorted({m["filename"]: m for m in manifest}.values(),
                      key=lambda x: x["date"], reverse=True)
    # cap index lists (last-4 hits can be many) keeping newest first
    order = {m["filename"]: i for i, m in enumerate(manifest)}
    for k in index:
        seen, uniq = set(), []
        for hit in sorted(index[k], key=lambda h: order.get(h[0], 9999)):
            t = tuple(hit)
            if t not in seen:
                seen.add(t); uniq.append(hit)
        index[k] = uniq[:40]
    json.dump(manifest, open("result_manifest.json", "w"), indent=1)
    compact = {k: [[order[h[0]], h[1]] for h in v] for k, v in index.items()}
    json.dump(compact, open("search_index.json", "w"), separators=(",", ":"))
    pages = ["", "search.html", "downloads.html"]
    urls = [(f"{BASE}/{p}", None) for p in pages]
    urls += [(f"{BASE}/result.html?file={m['filename']}", m["date"]) for m in manifest]
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, lastmod in urls:
        out.append(f"  <url><loc>{escape(loc)}</loc>" +
                   (f"<lastmod>{lastmod}</lastmod>" if lastmod else "") + "</url>")
    out.append("</urlset>")
    open("sitemap.xml", "w").write("\n".join(out) + "\n")
    print(f"manifest {len(manifest)} draws, search keys {len(index)}, sitemap {len(urls)} URLs")

if __name__ == "__main__":
    main()
