import os
import json
import requests
import re
import urllib3
import time
import logging
from datetime import datetime, timezone, timedelta
import html as _html
from bs4 import BeautifulSoup, Tag
from typing import Optional, Dict, Any

# ==========================================
# SETTINGS
# ==========================================
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

API_URL = os.environ.get("LOTTERY_API_URL", "https://indialotteryapi.com/wp-json/klr/v1/latest")
# Optional second source: set FALLBACK_API_URL (GitHub Actions variable/secret)
# to another JSON endpoint returning the same shape as the primary API.
FALLBACK_API_URL = os.environ.get("FALLBACK_API_URL", "")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("updateloto")
WEB_URL = "https://www.kllotteryresult.com/"

HEADERS = {
    "User-Agent": "Mozilla/5.0"
}

# ==========================================
# HELPERS
# ==========================================
def get_today_date_str():
    # IST always (GitHub runners are UTC; draw day is Indian date)
    return datetime.now(timezone(timedelta(hours=5, minutes=30))).strftime("%Y-%m-%d")


def extract_amount_from_label(label: str) -> Optional[int]:
    """Prize amount from a heading like '1st Prize Rs.12 Crore',
    '2nd Prize Rs.30,00,000/-' or '9th Prize Rs.300/-'. Crore/Lakh are
    checked before the plain Rs. number, otherwise 'Rs.12 Crore'
    would be misread as Rs.12."""
    if not label:
        return None
    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:Crore|Crores|Cr)\b", label, re.I)
    if m:
        return int(float(m.group(1)) * 10000000)
    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:Lakh|Lakhs)\b", label, re.I)
    if m:
        return int(float(m.group(1)) * 100000)
    cleaned = re.sub(r"[\s,\-/\\]", "", label)
    m = re.search(r"(?:Rs|₹)\.?\s*(\d{3,10})", cleaned, re.I)
    if m:
        return int(m.group(1))
    m = re.search(r"\b(\d{3,10})\b", cleaned)
    if m:
        return int(m.group(1))
    return None


# ==========================================
# STANDARD PRIZE DATA
# ==========================================
prize_map = {
    "1st": "1st_prize",
    "1st Prize": "1st_prize",

    "Cons": "consolation_prize",
    "Cons Prize": "consolation_prize",
    "Consolation": "consolation_prize",
    "Consolation Prize": "consolation_prize",

    "2nd": "2nd_prize",
    "2nd Prize": "2nd_prize",

    "3rd": "3rd_prize",
    "3rd Prize": "3rd_prize",

    "4th": "4th_prize",
    "4th Prize": "4th_prize",

    "5th": "5th_prize",
    "5th Prize": "5th_prize",

    "6th": "6th_prize",
    "6th Prize": "6th_prize",

    "7th": "7th_prize",
    "7th Prize": "7th_prize",

    "8th": "8th_prize",
    "8th Prize": "8th_prize",

    "9th": "9th_prize",
    "9th Prize": "9th_prize"
}

prize_amounts = {
    "1st_prize": 10000000,
    "consolation_prize": 5000,
    "2nd_prize": 3000000,
    "3rd_prize": 500000,
    "4th_prize": 5000,
    "5th_prize": 2000,
    "6th_prize": 1000,
    "7th_prize": 500,
    "8th_prize": 200,
    "9th_prize": 100
}

standard_labels = {
    "1st_prize": "1st Prize",
    "consolation_prize": "Consolation Prize",
    "2nd_prize": "2nd Prize",
    "3rd_prize": "3rd Prize",
    "4th_prize": "4th Prize",
    "5th_prize": "5th Prize",
    "6th_prize": "6th Prize",
    "7th_prize": "7th Prize",
    "8th_prize": "8th Prize",
    "9th_prize": "9th Prize"
}

def fetch_with_retries(url, attempts=3):
    """GET JSON with exponential backoff; returns parsed JSON or None."""
    for i in range(1, attempts + 1):
        try:
            r = requests.get(url, headers=HEADERS, timeout=30, verify=False)
            r.raise_for_status()
            return r.json()
        except Exception as e:
            log.warning("Fetch attempt %s/%s failed for %s: %s", i, attempts, url, e)
            if i < attempts:
                time.sleep(5 * i)
    return None


BUMPER_CODES = {"BR", "VB", "MC", "MY", "RK", "ON", "XM"}


def is_bumper(data):
    """Bumper draws have different amounts/counts (e.g. 1st Rs.12-30 crore,
    several 2nd/3rd winners, only 4 consolation, huge lower tiers, and
    sometimes no 9th prize). Detect from source data, never from weekday."""
    if not data:
        return False
    if str(data.get("lottery_code") or "").upper() in BUMPER_CODES:
        return True
    if "BUMPER" in str(data.get("lottery_name") or "").upper():
        return True
    amount = ((data.get("prizes") or {}).get("1st_prize") or {}).get("amount") or 0
    try:
        return int(re.sub(r"\D", "", str(amount)) or 0) > 10000000
    except Exception:
        return False


def normalize_prize_amounts(data):
    """Weekly draws always use the standard prize amounts.

    Sources sometimes publish wrong amounts (e.g. DL-84 on 2026-12-30
    came from the API with 2nd Prize Rs.25,00,000 and consolation
    Rs.8,000; correct is Rs.30,00,000 / Rs.5,000). For non-bumper
    draws override every known tier amount with prize_amounts.
    Bumper draws keep source amounts (they vary). Winner numbers are
    never touched. Returns True if any amount changed."""
    if not data or is_bumper(data):
        return False
    # Bundle entries carry draw_code instead of lottery_code.
    code = str(data.get("lottery_code") or
               str(data.get("draw_code") or "").split("-")[0]).upper()
    if code in BUMPER_CODES:
        return False
    changed = False
    for tier, amount in prize_amounts.items():
        prize = (data.get("prizes") or {}).get(tier)
        if isinstance(prize, dict) and prize.get("amount") != amount:
            prize["amount"] = amount
            changed = True
    return changed


def correct_recent_bundle_amounts(dates):
    """Fix wrong weekly amounts already saved for the given dates.

    Runs at the start of every update so an existing complete draw
    (which the rest of main() may skip as already saved, or refuse to
    overwrite with a partial) still gets its amounts corrected on
    re-run. Amounts only; numbers untouched. Only the given recent
    dates are touched, never the whole history."""
    if not os.path.exists("data_bundle.json"):
        return
    try:
        bundle = json.load(open("data_bundle.json", encoding="utf-8"))
    except Exception as e:
        log.warning("Amount correction: could not read bundle: %s", e)
        return
    changed = []
    for filename, draw in (bundle.get("draws") or {}).items():
        if draw.get("draw_date") in dates and normalize_prize_amounts(draw):
            changed.append(filename)
    if changed:
        with open("data_bundle.json", "w", encoding="utf-8") as f:
            json.dump(bundle, f, separators=(",", ":"), ensure_ascii=False)
        log.info("Corrected weekly prize amounts in %s", changed)


def _cleaned_winners(data, tier):
    winners = ((data.get("prizes") or {}).get(tier) or {}).get("winners") or []
    return [re.sub(r"\(.*?\)", "", str(w)).strip().upper() for w in winners if str(w).strip()]


def is_complete(data):
    """Refuse partial/wrong results. Weekly: strict counts. Bumper: top
    tiers present, most tiers present, and a large lower tier (so a
    half-published bumper is not mistaken for complete), with amounts
    and counts taken from the source, not weekly assumptions."""
    if not data or not data.get("prizes"):
        return False
    prizes = data["prizes"]
    # format + uniqueness for every tier the source gives (incl. extra tiers)
    for tier in prizes:
        cleaned = _cleaned_winners(data, tier)
        if len(set(cleaned)) != len(cleaned):
            log.warning("Invalid: duplicate numbers in %s", tier)
            return False
        for w in cleaned:
            if not re.match(r"^([A-Z]{2} ?\d{6}|\d{4})$", w):
                log.warning("Invalid number format in %s: %s", tier, w)
                return False
    if is_bumper(data):
        if len(_cleaned_winners(data, "1st_prize")) != 1:
            return False
        for tier in ("consolation_prize", "2nd_prize", "3rd_prize"):
            if len(_cleaned_winners(data, tier)) < 1:
                log.warning("Incomplete bumper: %s missing", tier)
                return False
        present = [t for t in prizes if _cleaned_winners(data, t)]
        total = sum(len(_cleaned_winners(data, t)) for t in present)
        big_lower = any(len(_cleaned_winners(data, t)) >= 50
                        for t in ("7th_prize", "8th_prize", "9th_prize", "10th_prize"))
        if len(present) < 7 or not (big_lower or total >= 200):
            log.warning("Incomplete bumper: %s tiers, %s winners", len(present), total)
            return False
        return True
    need = {"1st_prize":1,"consolation_prize":5,"2nd_prize":1,"3rd_prize":1,
            "4th_prize":10,"5th_prize":3,"6th_prize":10,"7th_prize":20,
            "8th_prize":20,"9th_prize":50}
    for tier, minimum in need.items():
        if len(_cleaned_winners(data, tier)) < minimum:
            log.warning("Incomplete: %s has %s winners (need %s)",
                        tier, len(_cleaned_winners(data, tier)), minimum)
            return False
    return True


def first_prize_digits(data):
    w = ((data.get("prizes") or {}).get("1st_prize") or {}).get("winners") or [""]
    return re.sub(r"\D", "", str(w[0]))[-6:]


# ==========================================
# LIVE PARTIAL RESULTS
# ==========================================
# During the draw, top tiers appear before the full list. A tier is
# published early only when it is well-formed AND confirmed: either the
# structured API reports it with no other source disagreeing, or >=2
# independent sources agree on the exact winner set. Lower tiers are
# published early only once they reach their complete minimum count.
COMPLETE_MIN = {"1st_prize": 1, "consolation_prize": 5, "2nd_prize": 1,
                "3rd_prize": 1, "4th_prize": 10, "5th_prize": 3,
                "6th_prize": 10, "7th_prize": 20, "8th_prize": 20,
                "9th_prize": 50}
TOP_TIERS = ["1st_prize", "consolation_prize", "2nd_prize", "3rd_prize"]


def _clean_winner(w):
    return re.sub(r"\(.*?\)", "", str(w)).strip().upper()


def tier_winners(data, tier):
    return [_clean_winner(w) for w in
            ((data.get("prizes") or {}).get(tier) or {}).get("winners") or []]


def tier_is_valid(data, tier):
    """Well-formed tier with enough winners to publish on its own."""
    winners = [w for w in tier_winners(data, tier) if w]
    if not winners:
        return False
    if is_bumper(data):
        # 1st is a single ticket; consolation/2nd/3rd may have several.
        if tier == "1st_prize" and len(winners) != 1:
            return False
    elif tier in TOP_TIERS:
        if tier == "consolation_prize":
            if len(winners) < 5:
                return False
        elif len(winners) != 1:
            return False
    elif tier in COMPLETE_MIN and len(winners) < COMPLETE_MIN[tier]:
        return False
    if len(set(winners)) != len(winners):
        return False
    pattern = r"^[A-Z]{2} ?\d{6}$" if tier in TOP_TIERS else r"^([A-Z]{2} ?\d{6}|\d{4})$"
    return all(re.match(pattern, w) for w in winners)


def tier_signature(data, tier):
    """Comparable winner set, ignoring locations/spacing/order."""
    return frozenset(re.sub(r"\s+", "", w) for w in tier_winners(data, tier) if w)


def build_partial(candidates, today):
    """Merge confirmed tiers from [(source_name, data), ...] for today.

    Returns a partial draw dict (status live-partial) or None. A tier is
    included only if >=2 sources agree on it exactly, or the API reports
    it and no other source reports a different value for that tier.
    """
    todays = [(n, d) for n, d in candidates
              if d and d.get("draw_date") == today and d.get("prizes")]
    if not todays:
        return None
    # All sources must be talking about the same draw code; drop outliers
    # (e.g. a stale page for a different draw with today's date in slug).
    codes = {}
    for name, d in todays:
        codes.setdefault(f"{d.get('lottery_code')}-{d.get('draw_number')}", []).append((name, d))
    code, group = max(codes.items(), key=lambda kv: len(kv[1]))
    if len(codes) > 1:
        log.warning("Partial: sources split across draw codes %s; using %s",
                    list(codes), code)
    prizes, confirmed_by = {}, {}
    all_tiers = list(TIER_ORDER) + sorted(
        {t for _, d in group for t in (d.get("prizes") or {})} - set(TIER_ORDER))
    for tier in all_tiers:
        reports = [(n, d) for n, d in group if tier_is_valid(d, tier)]
        if not reports:
            continue
        by_sig = {}
        for name, d in reports:
            by_sig.setdefault(tier_signature(d, tier), []).append((name, d))
        # Prefer a signature backed by >=2 sources; else API-only if the
        # API is the sole reporter (nobody disagrees).
        chosen = None
        for sig, reps in by_sig.items():
            if len(reps) >= 2:
                chosen = (sig, reps)
                break
        if chosen is None and len(by_sig) == 1 and reports[0][0] == "API":
            chosen = (next(iter(by_sig)), reports)
        if chosen is None:
            log.warning("Partial: %s not confirmed (%s source(s), %s distinct "
                        "value(s)); holding it back", tier, len(reports), len(by_sig))
            continue
        sig, reps = chosen
        src = reps[0][1]
        prizes[tier] = {"amount": (src["prizes"][tier].get("amount")
                                   if is_bumper(src) or tier not in prize_amounts
                                   else prize_amounts[tier]),
                        "label": src["prizes"][tier].get("label") or standard_labels.get(tier, tier.replace("_", " ").title()),
                        "winners": tier_winners(src, tier)}
        confirmed_by[tier] = [n for n, _ in reps]
    if not prizes:
        return None
    # Consolation digits must match the 1st prize digits; if both are
    # present and they disagree, something is wrong - hold consolation.
    if "1st_prize" in prizes and "consolation_prize" in prizes:
        first_digits = re.sub(r"\D", "", prizes["1st_prize"]["winners"][0])[-6:]
        if any(re.sub(r"\D", "", w)[-6:] != first_digits
               for w in prizes["consolation_prize"]["winners"]):
            log.warning("Partial: consolation digits != 1st prize digits; "
                        "holding consolation back")
            del prizes["consolation_prize"]
            confirmed_by.pop("consolation_prize", None)
    if not prizes:
        return None
    base = group[0][1]
    return {"lottery_name": base["lottery_name"],
            "draw_number": base["draw_number"],
            "lottery_code": base["lottery_code"],
            "draw_date": today,
            "prizes": prizes,
            "source": "live-partial",
            "status": "live-partial",
            "available_tiers": [t for t in all_tiers if t in prizes],
            "confirmed_by": confirmed_by}


# ==========================================
# API FETCH
# ==========================================
def fetch_api_data():

    print(f"Checking API: {API_URL}")
    data = fetch_with_retries(API_URL)
    if data is None and FALLBACK_API_URL:
        print("Primary API failed; trying FALLBACK_API_URL second source...")
        data = fetch_with_retries(FALLBACK_API_URL)
    return data


# ==========================================
# API PARSE
# ==========================================
def parse_api_data(data):

    if not data:
        return None

    draw_date = data.get("draw_date")

    draw_name = data.get(
        "draw_name",
        "Unknown"
    ).upper()

    full_code = data.get(
        "draw_code",
        "XX-00"
    )

    parts = (
        full_code.split("-")
        if "-" in full_code
        else [full_code[:2], full_code[2:]]
    )

    lottery_code = parts[0]

    draw_number = (
        parts[1]
        if len(parts) > 1
        else "00"
    )

    prizes_data = data.get("prizes", {})

    amounts_map = prizes_data.get("amounts", {})

    final_prizes = {}

    # ======================================
    # FIRST PRIZE
    # ======================================
    first_data = data.get("first", {})

    first_ticket = (
        first_data.get("ticket")
        or first_data.get("number")
        or first_data.get("winner")
        or ""
    )

    first_location = first_data.get("location", "").strip()

    first_amount = (
        first_data.get("amount")
        or amounts_map.get("1st")
        or amounts_map.get("first")
        or 10000000
    )

    try:
        first_amount = int(
            re.sub(r"[^\d]", "", str(first_amount))
        )
    except:
        first_amount = 10000000

    if first_ticket:

        formatted_first = str(first_ticket).strip()

        if first_location:
            formatted_first = (
                f"{formatted_first} "
                f"({first_location})"
            )

        final_prizes["1st_prize"] = {
            "amount": first_amount,
            "label": "1st Prize",
            "winners": [formatted_first]
        }

    # ======================================
    # OTHER PRIZES
    # ======================================
    std_amounts = {
        "consolation": 5000,
        "2nd": 3000000,
        "3rd": 500000,
        "4th": 5000,
        "5th": 2000,
        "6th": 1000,
        "7th": 500,
        "8th": 200,
        "9th": 100
    }

    ignore = ["amounts", "guess", "mc"]

    for api_key, val in prizes_data.items():

        if api_key in ignore:
            continue

        if api_key in ["1st", "first"]:
            continue

        norm_key = str(api_key).strip().lower().replace(" ", "_")
        my_key = (
            "consolation_prize"
            if norm_key == "consolation"
            else norm_key if norm_key.endswith("_prize")
            else f"{norm_key}_prize"
        )

        label = (
            "Consolation Prize"
            if norm_key == "consolation"
            else f"{str(api_key).strip().capitalize()} Prize"
        )

        winners = (
            val
            if isinstance(val, list)
            else [val] if val else []
        )

        # Amount from the source for now; normalize_prize_amounts()
        # below forces standard amounts for weekly draws and keeps
        # source amounts only for bumper draws.
        amt_val = std_amounts.get(api_key, 0)
        if isinstance(val, dict) and val.get("amount"):
            try:
                amt_val = int(re.sub(r"[^\d]", "", str(val["amount"])))
            except Exception:
                pass
            val = val.get("winners") or val.get("numbers") or []
        if api_key in amounts_map:

            try:
                amt_val = int(
                    re.sub(
                        r"[^\d]",
                        "",
                        str(amounts_map[api_key])
                    )
                )

            except:
                pass

        final_prizes[my_key] = {
            "amount": amt_val,
            "label": label,
            "winners": winners
        }

    result = {
        "lottery_name": draw_name,
        "draw_number": draw_number,
        "lottery_code": lottery_code,
        "draw_date": draw_date,
        "prizes": final_prizes,
        "source": "API"
    }
    normalize_prize_amounts(result)
    return result

# ==========================================
# WEB FALLBACK
# ==========================================
def fetch_web_data():

    try:
        print(f"Checking Website: {WEB_URL}")

        res = requests.get(
            WEB_URL,
            headers=HEADERS,
            timeout=30
        )

        soup = BeautifulSoup(res.text, "html.parser")

        link = None

        for a in soup.find_all("a", href=True):

            if re.search(
                r'/kerala-lottery-result-[A-Z]+-\d+',
                a["href"]
            ):

                link = a["href"]

                if not link.startswith("http"):
                    link = WEB_URL.rstrip("/") + link

                break

        if not link:
            print("No result link found.")
            return None

        print(f"Fetching Result Page: {link}")

        page = requests.get(
            link,
            headers=HEADERS,
            timeout=30
        )

        result_soup = BeautifulSoup(
            page.text,
            "html.parser"
        )

        title_text = ""

        h1 = result_soup.find("h1")

        if h1:
            title_text = h1.text.strip()

        # Date
        m = re.search(
            r"(\d{2})[./-](\d{2})[./-](\d{4})",
            title_text
        )

        if not m:
            print("Date not found.")
            return None

        draw_date = (
            f"{m.group(3)}-"
            f"{m.group(2)}-"
            f"{m.group(1)}"
        )

        # Name
        name_m = re.search(
            r"([A-Za-z\s]+)\s*\(",
            title_text
        )

        draw_name = (
            name_m.group(1).strip().upper()
            if name_m
            else "UNKNOWN"
        )

        # Draw code
        num_m = re.search(
            r"\(([^)]+)\)",
            title_text
        )

        full_code = (
            num_m.group(1)
            if num_m
            else "XX-00"
        )

        parts = (
            full_code.split("-")
            if "-" in full_code
            else [full_code[:2], full_code[2:]]
        )

        lottery_code = parts[0]

        draw_number = (
            parts[1]
            if len(parts) > 1
            else "00"
        )

        prizes = {}

        table = result_soup.find(
            "table",
            class_="w-full"
        )

        if table:

            current_key = None

            for row in table.find_all("tr"):

                th = row.find("th")

                if th:

                    label = th.get_text(strip=True)

                    for k, v in prize_map.items():

                        if k in label:

                            current_key = v

                            amount = extract_amount_from_label(label)

                            if amount is None:
                                amount = prize_amounts.get(
                                    current_key,
                                    0
                                )

                            prizes[current_key] = {
                                "amount": amount,
                                "label": standard_labels.get(
                                    current_key,
                                    label
                                ),
                                "winners": []
                            }

                            break

                tds = row.find_all("td")

                if tds and current_key:

                    nums = [
                        td.get_text(strip=True)
                        for td in tds
                        if td.get_text(strip=True)
                    ]

                    prizes[current_key]["winners"].extend(nums)

        if not prizes:
            return None

        result = {
            "lottery_name": draw_name,
            "draw_number": draw_number,
            "lottery_code": lottery_code,
            "draw_date": draw_date,
            "prizes": prizes,
            "source": "WEB"
        }
        normalize_prize_amounts(result)
        return result

    except Exception as e:
        print(f"Fallback Error: {e}")
        return None



# ==========================================
# WEBSITE FALLBACK SOURCES (2+ must agree)
# ==========================================
# Reputable public result sites checked 2026-12-30:
#  - keralalotteries.net  (Blogger; slug ...-result-ss-552-today-29-12-2026.html)
#  - kllotteryresult.com  (slug /sthree-sakthi-ss-552-today-result-december-29-2026)
# Both list prizes as "1st Prize ..." headings followed by numbers, so one
# defensive text parser handles both. Goodreturns/OnManorama lottery URLs
# returned 404 when checked, so they are not used.
WEB_SOURCES = [
    ("keralalotteries.net", "https://www.keralalotteries.net/"),
    ("kllotteryresult.com", "https://www.kllotteryresult.com/"),    ("dailykeralalottery.com", "https://www.dailykeralalottery.com/"), ("onmanorama.com", "https://www.onmanorama.com/news/kerala.html"), ("heykerala.com", "https://heykerala.com/"),
]
TIER_ORDER = ["1st_prize", "consolation_prize", "2nd_prize", "3rd_prize",
              "4th_prize", "5th_prize", "6th_prize", "7th_prize",
              "8th_prize", "9th_prize"]
TIER_HEADING = re.compile(
    r"^(1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th|First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Consolation|Special)\s+Prize\b", re.I)
STOP_MARKERS = ("advertisement", "repeated numbers", "prize structure",
                "result yesterday", "live updates", "----", "result (today)", "the prize winners are advised", "official result", "more ", "faqs", "about this draw", "disclaimer", "was drawn by", "always check")


def _page_lines(html_text):
    t = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", html_text, flags=re.S | re.I)
    t = re.sub(r"<[^>]+>", "\n", t)
    t = _html.unescape(t).replace("\xa0", " ")
    return [l.strip() for l in t.splitlines() if l.strip()]


def parse_result_page(html_text, url):
    """Parse a result page into the same shape as parse_api_data, or None."""
    lines = _page_lines(html_text)
    # locate first heading line for each tier, in page order
    heads = []
    seen = set()
    for i, line in enumerate(lines):
        m = TIER_HEADING.match(line)
        if m:
            key = ("consolation_prize" if m.group(1).lower() == "consolation"
                   else {"first": "1st_prize", "second": "2nd_prize", "third": "3rd_prize", "fourth": "4th_prize", "fifth": "5th_prize", "sixth": "6th_prize", "seventh": "7th_prize", "eighth": "8th_prize", "ninth": "9th_prize"}.get(m.group(1).lower(), f"{m.group(1).lower()}_prize"))
            if key not in seen:
                seen.add(key)
                heads.append((i, key))
    # Accept a partial page: headings present must be an in-order subset of
    # TIER_ORDER (live pages add tiers as they are drawn). Completeness is
    # judged later by is_complete()/tier_is_valid(), not here.
    keys = [k for _, k in heads]
    known = [k for k in keys if k in TIER_ORDER]
    if not keys or known != [t for t in TIER_ORDER if t in known]:
        log.warning("Fallback parse: tier headings missing/out of order in %s", url)
        return None
    prizes = {}
    for idx, (start, key) in enumerate(heads):
        end = heads[idx + 1][0] if idx + 1 < len(heads) else len(lines)
        section = []
        for line in lines[start + 1:end]:
            if any(marker in line.lower() for marker in STOP_MARKERS):
                break
            section.append(line)
        text = re.sub(r"(?:₹|Rs\.?)\s*[\d,]+", " ", " ".join([lines[start]] + section))
        if key in ("1st_prize", "consolation_prize", "2nd_prize", "3rd_prize"):
            winners = list(dict.fromkeys(
                f"{a} {b}" for a, b in re.findall(r"\b([A-Z]{2})\s*(\d{6})\b", text)))
            if key == "1st_prize":
                winners = winners[:1]
        else:
            # last-4 numbers only; ignore amounts/dates (not standalone 4-digit
            # tokens in these sections) and dedupe repeated endings
            winners = list(dict.fromkeys(re.findall(r"(?<!\d)(\d{4})(?!\d)", text)))
        heading_amount = extract_amount_from_label(lines[start])
        prizes[key] = {"amount": heading_amount or prize_amounts.get(key, 0),
                       "label": standard_labels.get(key, key.replace("_", " ").title()),
                       "winners": winners}
    # draw code + date from URL slug (both sites embed them), else page text
    code_m = re.search(r"\b([A-Z]{2})-(\d{2,4})\b", url.upper())
    url = re.sub(r"(\d{4})/(\d{2})/(\d{2})", r"\3-\2-\1", url); url = re.sub(r"(\d{4})-(\d{2})-(\d{2})", r"\3-\2-\1", url); date_m = re.search(r"(\d{2})-(\d{2})-(\d{4})", url)
    if date_m:
        draw_date = f"{date_m.group(3)}-{date_m.group(2)}-{date_m.group(1)}"
    else:
        # slug like ...-december-29-2026
        months = {m: i + 1 for i, m in enumerate(
            ["january", "february", "march", "april", "may", "june", "july",
             "august", "september", "october", "november", "december"])}
        wm = re.search(r"(january|february|march|april|may|june|july|august|"
                       r"september|october|november|december)-(\d{1,2})-(\d{4})",
                       url.lower())
        if not wm:
            log.warning("Fallback parse: date not found for %s", url)
            return None
        draw_date = f"{wm.group(3)}-{months[wm.group(1)]:02d}-{int(wm.group(2)):02d}"
    if not code_m:
        log.warning("Fallback parse: code not found for %s", url)
        return None
    names = {"BT": "BHAGYATHARA", "SS": "STHREE SAKTHI", "DL": "DHANALEKSHMI",
             "KN": "KARUNYA PLUS", "SK": "SUVARNA KERALAM", "KR": "KARUNYA",
             "SM": "SAMRUDHI", "FF": "FIFTY FIFTY", "BR": "BUMPER",
             "VB": "VISHU BUMPER"}
    page_text = " ".join(lines).upper()
    bumper_m = re.search(
        r"(CHRISTMAS NEW YEAR|THIRUVONAM|POOJA|MONSOON|SUMMER|VISHU)\s+BUMPER",
        page_text)
    lottery_name = (bumper_m.group(0) if bumper_m
                    else names.get(code_m.group(1), "KERALA LOTTERY"))
    result = {"lottery_name": lottery_name,
              "draw_number": code_m.group(2), "lottery_code": code_m.group(1),
              "draw_date": draw_date, "prizes": prizes, "source": url}
    normalize_prize_amounts(result)
    return result


def fetch_web_source(name, home_url, today, accept_dates=None):
    """Find today's result link on a source homepage and parse it."""
    try:
        home = requests.get(home_url, headers=HEADERS, timeout=30)
        home.raise_for_status()
        y, mo, d = today.split("-")
        date_variants = [f"{d}-{mo}-{y}", f"{d}/{mo}/{y}", today, f"{y}/{mo}/{d}"] + list(accept_dates or [])
        links = re.findall(r'href="([^"]+)"', home.text)
        candidates = []
        for href in links:
            low = href.lower()
            if "result" not in low:
                continue
            if any(v in href for v in date_variants) or "today" in low:
                full = href if href.startswith("http") else re.match(r"https?://[^/]+", home_url).group(0) + "/" + href.lstrip("/")
                if full not in candidates:
                    candidates.append(full)
        for link in sorted([u for u in candidates if today in u or f"{d}-{mo}-{y}" in u or f"{y}/{mo}/{d}" in u] or candidates, key=lambda u: 0 if (today in u or f"{d}-{mo}-{y}" in u) else 1 if "today" in u.lower() else 2)[:8]:
            page = requests.get(link, headers=HEADERS, timeout=30)
            if page.status_code != 200:
                continue
            parsed = parse_result_page(page.text, link)
            if parsed and parsed["draw_date"] in (accept_dates or {today}):
                log.info("Fallback source %s parsed %s-%s counts %s", name,
                         parsed["lottery_code"], parsed["draw_number"], {t: len(tier_winners(parsed, t)) for t in TIER_ORDER})
                return parsed
        log.warning("Fallback source %s: no parseable today result", name)
    except Exception as e:
        log.warning("Fallback source %s failed: %s", name, e)
    return None


def collect_web_sources(today, accept_dates=None):
    """All parseable today results from web sources, complete or partial.

    Returns [(source_name, data), ...]. The legacy scraper reads the SAME
    kllotteryresult.com, so it is only a backup parser for that one
    source - never a second independent vote.
    """
    results = []
    for name, home in WEB_SOURCES:
        parsed = fetch_web_source(name, home, today, accept_dates)
        if parsed:
            results.append((name, parsed))
    if not any(n == "kllotteryresult.com" for n, _ in results):
        legacy = fetch_web_data()
        if legacy and legacy["draw_date"] in (accept_dates or {today}):
            results.append(("kllotteryresult.com", legacy))
    return results


def fetch_web_fallback_agreed(today, web_sources=None):
    """Publish only if >=2 independent sites are complete AND agree on 1st prize."""
    if web_sources is None:
        web_sources = collect_web_sources(today)
    results = [(n, d) for n, d in web_sources if is_complete(d)]
    for name, d in web_sources:
        if not is_complete(d):
            log.warning("Fallback source %s incomplete; not counting it as complete", name)
    if len(results) < 2:
        log.warning("Fallback: only %s complete source(s); NOT publishing complete, retry next run",
                    len(results))
        return None
    firsts = {first_prize_digits(r) for _, r in results}
    if len(firsts) != 1:
        log.warning("Fallback sources disagree on 1st prize %s; NOT publishing", firsts)
        return None
    log.info("Fallback: %s sources agree on 1st prize %s",
             [n for n, _ in results], firsts.pop())
    pairs = [(results[i], results[j]) for i in range(len(results)) for j in range(i + 1, len(results)) if all(tier_signature(results[i][1], t) == tier_signature(results[j][1], t) for t in TIER_ORDER)]; log.info("Complete tier counts: %s", [(n, {t: len(tier_winners(d, t)) for t in TIER_ORDER}) for n, d in results]); log.info("Agreeing complete pair: %s", [(a[0], b[0]) for a, b in pairs]); return pairs[0][0][1] if pairs else None

# ==========================================
# SAVE JSON
# ==========================================
def save_data(data):

    if not data:
        return False

    status = data.get("status") or "complete"
    ist = timezone(timedelta(hours=5, minutes=30))
    output = {
        "lottery_name": data["lottery_name"],
        "draw_number": data["draw_number"],
        "draw_date": data["draw_date"],
        "venue": "GORKY BHAVAN NEAR BAKERY JUNCTION THIRUVANANTHAPURAM",
        "prizes": data["prizes"],
        "draw_code": f"{data['lottery_code']}-{data['draw_number']}",
        "downloadLink": "",
        "status": status,
        "available_tiers": [t for t in TIER_ORDER if t in (data.get("prizes") or {})]
                           + sorted(set(data.get("prizes") or {}) - set(TIER_ORDER)),
        "updated_at_ist": datetime.now(ist).strftime("%Y-%m-%d %H:%M:%S IST"),
    }
    if data.get("confirmed_by"):
        output["confirmed_by"] = data["confirmed_by"]
    # Weekly amounts are always the standard ones, whatever the
    # source said; bumper amounts stay as published by the source.
    output["lottery_code"] = data.get("lottery_code")
    normalize_prize_amounts(output)
    del output["lottery_code"]

    filename = (
        f"{data['lottery_code']}-"
        f"{data['draw_number']}-"
        f"{data['draw_date']}.json"
    )

    # Primary store: single data_bundle.json (easy GitHub web upload / commit)
    bundle = {"latest": None, "draws": {}}
    if os.path.exists("data_bundle.json"):
        try:
            bundle = json.load(open("data_bundle.json", encoding="utf-8"))
        except Exception as e:
            log.warning("Could not read data_bundle.json, starting fresh: %s", e)
    existing = (bundle.get("draws") or {}).get(filename) or {}
    if status == "live-partial" and existing:
        if (existing.get("status") or "complete") == "complete":
            log.warning("Refusing to overwrite complete %s with partial", filename)
            return False
        # Never regress: keep tiers already published if this run's
        # sources temporarily lack them (and do not contradict them).
        for tier, prize in (existing.get("prizes") or {}).items():
            if tier not in output["prizes"]:
                output["prizes"][tier] = prize
        output["available_tiers"] = ([t for t in TIER_ORDER if t in output["prizes"]]
                                      + sorted(set(output["prizes"]) - set(TIER_ORDER)))
        output["lottery_code"] = data.get("lottery_code")
        normalize_prize_amounts(output)
        del output["lottery_code"]
    bundle.setdefault("draws", {})[filename] = output
    latest_fn = bundle.get("latest")
    latest_date = (bundle["draws"].get(latest_fn) or {}).get("draw_date", "")
    if data["draw_date"] >= latest_date:
        bundle["latest"] = filename
    with open("data_bundle.json", "w", encoding="utf-8") as f:
        json.dump(bundle, f, separators=(",", ":"), ensure_ascii=False)
    print(f"Saved into data_bundle.json: {filename} (latest={bundle['latest']})")

    # Optional: also keep note/<file> + note/latest.json for local/backup use.
    # Not required by the site and not committed by the workflow.
    try:
        os.makedirs("note", exist_ok=True)
        with open(f"note/{filename}", "w", encoding="utf-8") as f:
            json.dump(output, f, indent=2, ensure_ascii=False)
        with open("note/latest.json", "w", encoding="utf-8") as f:
            json.dump(output, f, indent=2, ensure_ascii=False)
    except Exception as e:
        log.warning("Optional note/ write failed (bundle already saved): %s", e)

    return True


# ==========================================
# MAIN
# ==========================================
def main():

    today = get_today_date_str()
    yesterday = (datetime.strptime(today, "%Y-%m-%d") - timedelta(days=1)).strftime("%Y-%m-%d")
    print(f"--- Starting Update ({today}) ---")
    # Postponed / late-published draws: the source date/code/name are
    # authoritative, not the weekday schedule. A draw dated yesterday
    # is still accepted if we do not already have it complete (it may
    # have been postponed to today or published late); today's draw
    # always takes preference when both appear.
    accept_dates = {today, yesterday}
    # Even if today's/yesterday's draw is already saved complete and
    # gets skipped below, wrong weekly amounts in it are corrected.
    correct_recent_bundle_amounts(accept_dates)

    # Collect every source once: API, optional fallback API, web sites.
    # Complete results keep the old strict rules; if no complete result
    # is confirmed yet, confirmed top tiers go out as live-partial so
    # the site can show 1st/consolation/2nd/3rd as they are drawn.
    candidates = []
    api_clean = parse_api_data(fetch_with_retries(API_URL))
    if api_clean and api_clean["draw_date"] in accept_dates:
        candidates.append(("API", api_clean))
    if FALLBACK_API_URL:
        second = parse_api_data(fetch_with_retries(FALLBACK_API_URL))
        if second and second["draw_date"] in accept_dates:
            candidates.append(("FALLBACK_API", second))
    web_sources = collect_web_sources(today, accept_dates)
    candidates.extend(web_sources)
    # Prefer today's draw; fall back to yesterday's only if no source
    # has a draw dated today (postponed/late case).
    draw_date = today if any(d["draw_date"] == today for _, d in candidates) else yesterday
    if draw_date != today and candidates:
        log.info("No draw dated today yet; using source-dated draw %s "
                 "(postponed or late-published)", draw_date)
    if draw_date == yesterday:
        # Ignore a stale yesterday result we already have complete;
        # only a postponed/late draw still missing or partial matters.
        existing = {}
        if os.path.exists("data_bundle.json"):
            try:
                existing = json.load(open("data_bundle.json", encoding="utf-8")).get("draws") or {}
            except Exception:
                existing = {}
        def _already_complete(d):
            fn = f"{d['lottery_code']}-{d['draw_number']}-{d['draw_date']}.json"
            e = existing.get(fn) or {}
            return bool(e) and (e.get("status") or "complete") == "complete"
        candidates = [(n, d) for n, d in candidates if not _already_complete(d)]
        web_sources = [(n, d) for n, d in web_sources if not _already_complete(d)]
        if not candidates:
            draw_date = today
    candidates = [(n, d) for n, d in candidates if d["draw_date"] == draw_date]
    web_sources = [(n, d) for n, d in web_sources if d["draw_date"] == draw_date]
    log.info("Sources for today: %s",
             [(n, "complete" if is_complete(d) else "partial") for n, d in candidates])

    saved_status = None
    api_complete = next((d for n, d in candidates
                         if n == "API" and is_complete(d)), None)
    other_complete_firsts = {first_prize_digits(d) for n, d in candidates
                             if n != "API" and is_complete(d)}
    if api_complete and other_complete_firsts in (set(), {first_prize_digits(api_complete)}):
        print("API has today's complete result.")
        if save_data(api_complete):
            saved_status = "complete"
    else:
        if api_complete:
            log.warning("Complete sources disagree on 1st prize; not publishing complete.")
        web_clean = fetch_web_fallback_agreed(draw_date, web_sources)
        if web_clean:
            print("Two website sources agree on today's complete result.")
            if save_data(web_clean):
                saved_status = "complete"

    if not saved_status:
        partial = build_partial(candidates, draw_date)
        if partial:
            print(f"Publishing live-partial tiers: {partial['available_tiers']} "
                  f"confirmed by {partial['confirmed_by']}")
            if save_data(partial):
                saved_status = "live-partial"
        else:
            print("No confirmed result (complete or partial) yet.")

    # Update status (visible in repo; helps spot a stuck automation)
    saved_today, result_status, available = False, None, []
    if os.path.exists("data_bundle.json"):
        try:
            _b = json.load(open("data_bundle.json", encoding="utf-8"))
            _latest = (_b.get("draws") or {}).get(_b.get("latest")) or {}
            saved_today = _latest.get("draw_date") in (today, draw_date)
            if saved_today:
                result_status = _latest.get("status") or "complete"
                available = _latest.get("available_tiers") or []
        except Exception:
            saved_today = False
    with open("status.json", "w") as f:
        json.dump(
            {
                "last_check": today,
                "checked_at_utc": datetime.utcnow().isoformat() + "Z",
                "today_result_saved": bool(saved_today),
                "result_status": result_status,
                "available_tiers": available,
                "status": ("updated" if result_status == "complete"
                           else "live_partial" if result_status == "live-partial"
                           else "waiting_for_result"),
            },
            f, indent=2
        )
    if result_status != "complete":
        log.warning("Today's complete result not saved yet (%s); next run retries.",
                    result_status or "nothing")
    print("Done.")


if __name__ == "__main__":
    main()
