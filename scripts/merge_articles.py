import json
import os

ROOT = r"C:\Users\luan-\.gemini\antigravity\scratch\oab-lei-seca-trilha"
SCRIPTS = os.path.join(ROOT, "scripts")
ENRICHED_DIR = os.path.join(SCRIPTS, "enriched")
OUT_DIR = os.path.join(ROOT, "public", "data")
os.makedirs(OUT_DIR, exist_ok=True)

with open(os.path.join(SCRIPTS, "parsed_articles.json"), "r", encoding="utf-8") as f:
    parsed = json.load(f)

with open(os.path.join(SCRIPTS, "chunks_manifest.json"), "r", encoding="utf-8") as f:
    manifest = json.load(f)

# Load all enriched items by (section, key)
enriched_map = {}
for c in manifest:
    cid = c["chunk_id"]
    sec = c["section"]
    epath = os.path.join(ENRICHED_DIR, f"chunk_{cid:03d}.json")
    with open(epath, "r", encoding="utf-8") as f:
        edata = json.load(f)
    for it in edata.get("items", []):
        enriched_map[(sec, it["key"])] = it

total = 0
matched_enriched = 0
for sec_key, sec_val in parsed.items():
    for it in sec_val["items"]:
        total += 1
        en = enriched_map.get((sec_key, it["key"]))
        if en:
            matched_enriched += 1
            it["priority"] = en.get("priority", 2)
            it["topic"] = en.get("topic", "")
            it["commentary"] = en.get("commentary", "")
            it["fgv_x"] = en.get("fgv_x", "")
        else:
            it["priority"] = 2
            it["topic"] = sec_val["title"]
            it["commentary"] = "Artigo integrante da meta oficial de lei seca para a 1ª Fase da OAB."
            it["fgv_x"] = "Atenção à redação literal, prazos e exceções previstas neste dispositivo."

out_path = os.path.join(OUT_DIR, "articles.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(parsed, f, ensure_ascii=False)

size_mb = os.path.getsize(out_path) / (1024 * 1024)
print(f"Merged {matched_enriched}/{total} enriched articles -> {out_path} ({size_mb:.2f} MB)")
