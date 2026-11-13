import json, re, html

B = r"data\店铺\fix\v2"


def load(name):
    raw = open(f"{B}\\{name}", encoding="utf-8", errors="replace").read()
    i = raw.find('{"data"')
    if i < 0:
        i = raw.find('{')
    return json.loads(raw[i:])


s = load("live_state.json")["data"]
sh = s["shop"]
print("SHOP:", sh["name"], "| currency:", sh["currencyCode"],
      "| presentment:", sh["enabledPresentmentCurrencies"],
      "| taxesIncluded:", sh["taxesIncluded"], "taxShipping:", sh["taxShipping"])
print("SHIPS TO:", len(sh["shipsToCountries"]), sh["shipsToCountries"])

for p in s["deliveryProfiles"]["nodes"]:
    print(f"\nPROFILE default={p['default']}")
    for g in p["profileLocationGroups"]:
        for z in g["locationGroupZones"]["nodes"]:
            cc = [c["code"]["countryCode"] for c in z["zone"]["countries"]]
            print(f"  ZONE {z['zone']['name']!r}: {len(cc)} countries -> {','.join(cc)}")
            for m in z["methodDefinitions"]["nodes"]:
                price = m["rateProvider"].get("price") or {}
                conds = []
                for c in m["methodConditions"]:
                    crit = c["conditionCriteria"] or {}
                    conds.append(f"{c['field']}{c['operator']}{crit.get('amount')}{crit.get('currencyCode','')}")
                print(f"    - {m['name']}: {price.get('amount')} {price.get('currencyCode')} "
                      f"active={m['active']} cond={conds or 'none'}")

for mk in s["markets"]["nodes"]:
    codes = [r.get("code") for r in mk["regions"]["nodes"] if r.get("code")]
    print(f"\nMARKET {mk['handle']} enabled={mk['enabled']} primary={mk['primary']} regions={len(codes)}")
    print("  ", ",".join(codes))
    for x in ("CH", "NO"):
        print(f"   contains {x}: {x in codes}")

pg = load("pages_now.json")["data"]["pages"]["nodes"]
print("\n=== PAGES ===")
for n in pg:
    b = n["body"] or ""
    print(f'{n["handle"]:<22} pub={str(n["isPublished"]):<5} len={len(b):<5} id={n["id"].split("/")[-1]}')
