#!/usr/bin/env python3
"""Read the gold price Google Sheet (as CSV), update the price-data JSON in index.html
and record today's price in prices.json for the price chart.

Prices come from a "Publish to web" CSV of the price tab only; the spreadsheet
stays private. Only the <script id="price-data"> line is changed.
The 10:05 daily run and manual runs always refresh the stamp; the other runs
leave index.html untouched unless a price changed. prices.json keeps one row per
day (the last price of that day) and is updated on every run, because a price can
also reach index.html from a direct push that does not touch prices.json.
"""
import csv
import io
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timedelta, timezone

# "Publish to web" CSV of the price tab (ລາຄາຄຳ, formerly ชีต1) only. The spreadsheet itself is
# private (Restricted) because other tabs hold customer data; never link it here.
CSV_URL = (
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vSHgeFzG6d2GaSqZK-LO5PDgDWRmmz2f3L7FlKS86ZU2N76AP6u5cuLbNT3M02E2HHjd6BBmH4ueoDB"
    "/pub?gid=0&single=true&output=csv"
)
DAILY_SCHEDULE = "5 3 * * *"
INDEX = "index.html"
HISTORY = "prices.json"
HISTORY_COLS = ["date", "baht1", "bar_sell", "buy_jewelry", "buy_bar_max"]

# Column A label -> key in price-data (column C holds the price)
LABELS = {
    "1 ບາດ": "baht1",
    "2 ສະຫຼຶງ": "salung2",
    "1 ສະຫຼຶງ": "salung1",
    "5 ຫຸນ": "hun5",
    "3 ຫຸນ": "hun3",
    "2 ຫຸນ": "hun2",
    "1 ຫຸນ": "hun1",
    "ຄຳແທ່ງ 1 ກຣາມ": "bar_gram",
    "ລາຄາຂາຍຄຳແທ່ງ 1 ບາດ": "bar_sell",
    "ຊື້ເຂົ້າ ຮູບປະພັນ": "buy_jewelry",
    "ຊື້ເຂົ້າ ຄຳແທ່ງ": "buy_bar_max",
}
# ຊື່ເກົ່າຂອງແຖວໃນຊີດ ທີ່ຍັງອ່ານໄດ້
ALIASES = {"ຊື້ເຂົ້າ ຄຳແທ່ງສູງສຸດ": "buy_bar_max"}


def norm(s):
    return re.sub(r"\s+", "", s or "")


def fetch_rows():
    req = urllib.request.Request(CSV_URL, headers={"User-Agent": "litpasong-price-bot"})
    with urllib.request.urlopen(req, timeout=60) as r:
        text = r.read().decode("utf-8-sig")
    if text.lstrip().startswith("<"):
        sys.exit("Sheet returned HTML, not CSV: check that the price tab (ລາຄາຄຳ, formerly ชีต1) is still published to the web as CSV")
    return list(csv.reader(io.StringIO(text)))


def read_prices(rows):
    wanted = {norm(label): key for label, key in list(LABELS.items()) + list(ALIASES.items())}
    prices = {}
    for row in rows:
        if len(row) < 3:
            continue
        key = wanted.get(norm(row[0]))
        if key and key not in prices:
            digits = re.sub(r"[,\s]", "", row[2])
            if digits.isdigit() and int(digits) > 0:
                prices[key] = f"{int(digits):,}"
    missing = [label for label, key in LABELS.items() if key not in prices]
    if missing:
        sys.exit("Missing or non-numeric price for: " + ", ".join(missing))
    return prices


def record_history(prices, day):
    """Upsert today's row. Returns True if prices.json changed."""
    rows = []
    if os.path.exists(HISTORY):
        with open(HISTORY, encoding="utf-8") as f:
            rows = json.load(f)["rows"]
    row = [day] + [int(prices[k].replace(",", "")) for k in HISTORY_COLS[1:]]
    if row in rows:
        return False
    rows = [r for r in rows if r[0] != day] + [row]
    rows.sort(key=lambda r: r[0])
    body = ",\n".join(json.dumps(r) for r in rows)
    with open(HISTORY, "w", encoding="utf-8") as f:
        f.write('{"cols": ' + json.dumps(HISTORY_COLS) + ', "rows": [\n' + body + "\n]}\n")
    return True


def payload_rows():
    """Rows sent by the Google Sheet itself (Apps Script SitePush.gs) when a price is edited.
    Reading them from the event avoids the few minutes of cache on the published CSV."""
    raw = os.environ.get("PRICES_ROWS", "").strip()
    if not raw or raw == "null":
        return None
    rows = json.loads(raw)
    if not isinstance(rows, list):
        sys.exit("client_payload.rows is not a list")
    return [[str(c) for c in row] for row in rows if isinstance(row, list)]


def main():
    rows = payload_rows()
    if rows is not None:
        print("Prices from the sheet's edit event")
    prices = read_prices(rows if rows is not None else fetch_rows())
    now = datetime.now(timezone(timedelta(hours=7)))  # Asia/Vientiane
    if record_history(prices, now.strftime("%Y-%m-%d")):
        print("prices.json updated")

    with open(INDEX, encoding="utf-8") as f:
        html = f.read()
    pattern = re.compile(r'(<script id="price-data" type="application/json">)(.*?)(</script>)')
    m = pattern.search(html)
    if not m:
        sys.exit("price-data script not found in index.html")
    old = json.loads(m.group(2))

    forced = (
        os.environ.get("GITHUB_EVENT_NAME") != "schedule"
        or os.environ.get("SCHEDULE") == DAILY_SCHEDULE
    )
    changed = {k: (old.get(k), v) for k, v in prices.items() if old.get(k) != v}
    if not changed and not forced:
        print("Prices unchanged; leaving index.html as is")
        return

    data = {"stamp": now.strftime("ອັບເດດ ວັນທີ %d/%m/%Y ເວລາ %H:%M ໂມງ"), **prices}
    new_json = json.dumps(data, ensure_ascii=False)
    html = html[: m.start(2)] + new_json + html[m.end(2):]
    with open(INDEX, "w", encoding="utf-8") as f:
        f.write(html)

    for k, (a, b) in changed.items():
        print(f"{k}: {a} -> {b}")
    print(data["stamp"])


if __name__ == "__main__":
    main()
