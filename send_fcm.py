#!/usr/bin/env python3
"""Send one FCM push to topic webdroid_topic when today's draw is complete.
Runs in GitHub Actions after build_manifest.py. Secret: FIREBASE_SERVICE_ACCOUNT_JSON.
Dedupes via .last_notified_draw file committed by the workflow. Never prints secrets."""
import json, os, sys
import requests
from google.oauth2 import service_account
from google.auth.transport.requests import Request

TOPIC = "webdroid_topic"
MARKER = ".last_notified_draw"

def main():
    secret = os.environ.get("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    if not secret:
        print("FIREBASE_SERVICE_ACCOUNT_JSON secret not set; skipping push.")
        return 0
    try:
        status = json.load(open("status.json"))
        latest = json.load(open("latest.json"))
    except Exception as e:
        print(f"status/latest unreadable ({e}); skipping push.")
        return 0
    tiers = set(status.get("available_tiers") or [])
    needed = {"1st_prize","2nd_prize","3rd_prize","8th_prize","9th_prize"}
    if status.get("result_status") != "complete" and not needed.issubset(tiers):
        print(f"Status {status.get('result_status')!r}, tiers {sorted(tiers)}; no push yet.")
        return 0
    draw_file = latest.get("latest", "")
    draw = latest.get("draws", {}).get(draw_file, {})
    code = f"{draw.get('lottery_name','').title()} {draw.get('draw_number','')}".strip()
    draw_id = draw_file or code
    if os.path.exists(MARKER) and open(MARKER).read().strip() == draw_id:
        print(f"Already notified for {draw_id}; skipping duplicate.")
        return 0
    first = (draw.get("prizes", {}).get("1st_prize", {}).get("winners") or [""])[0]
    info = json.loads(secret)
    creds = service_account.Credentials.from_service_account_info(
        info, scopes=["https://www.googleapis.com/auth/firebase.messaging"])
    creds.refresh(Request())
    project = info["project_id"]
    payload = {"message": {
        "topic": TOPIC,
        "notification": {
            "title": f"🎉 {code} Result Out! | ഫലം പ്രസിദ്ധീകരിച്ചു!",
            "body": (f"🏆 1st Prize ₹1 Crore: {first}\n"
                     f"നിങ്ങളുടെ ടിക്കറ്റ് അടിച്ചോ? ഇപ്പോൾ തന്നെ check ചെയ്യൂ 👉")},
        "data": {"draw_file": draw_file, "draw_code": code,
                 "draw_date": draw.get("draw_date", ""), "type": "result_complete"},
        "android": {"priority": "high",
                    "notification": {"channel_id": "lottery_results"}}}}
    r = requests.post(
        f"https://fcm.googleapis.com/v1/projects/{project}/messages:send",
        headers={"Authorization": f"Bearer {creds.token}",
                 "Content-Type": "application/json"},
        json=payload, timeout=30)
    print("FCM response:", r.status_code)
    if r.ok:
        open(MARKER, "w").write(draw_id + "\n")
        print(f"Push sent for {draw_id}; marker updated.")
        return 0
    print("FCM send failed:", r.text[:300])
    return 1

if __name__ == "__main__":
    sys.exit(main())
