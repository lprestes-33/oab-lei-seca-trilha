import fitz
import json
import os
import re

PDF_PATH = r"C:\Users\luan-\.gemini\antigravity\brain\0b438f0e-9db1-460c-9a07-d7afcaea4c4f\scratch\artigos_oab.pdf"
OUT_DIR = r"C:\Users\luan-\.gemini\antigravity\scratch\oab-lei-seca-trilha\scripts"
os.makedirs(OUT_DIR, exist_ok=True)

doc = fitz.open(PDF_PATH)

# Map (page_1based, table_index_0based) -> section_key
TABLE_MAP = {
    (3, 0): "estatuto_oab",
    (3, 1): "codigo_etica",
    (4, 0): "regulamento_oab",
    (5, 0): "constituicao_federal",
    (5, 1): "codigo_penal",
    (6, 0): "codigo_penal",
    (7, 0): "cpp",
    (8, 0): "cpp",
    (8, 1): "clt_trabalho",
    (9, 0): "clt_processo_trabalho",
    (10, 0): "ctn",
    (10, 1): "codigo_civil",
    (11, 0): "codigo_civil",
    (11, 1): "codigo_civil_empresarial",
    (12, 0): "codigo_civil_empresarial",
    (12, 1): "cpc",
    (13, 0): "cpc",
}

SECTIONS = {
    "estatuto_oab": {"title": "Estatuto da OAB", "law": "Lei nº 8.906/1994", "discipline": "Ética Profissional", "articles": []},
    "codigo_etica": {"title": "Código de Ética e Disciplina", "law": "Resolução CFOAB nº 02/2015", "discipline": "Ética Profissional", "articles": []},
    "regulamento_oab": {"title": "Regulamento Geral da OAB", "law": "Regulamento Geral do EAOAB", "discipline": "Ética Profissional", "articles": []},
    "constituicao_federal": {"title": "Constituição Federal", "law": "CF/1988", "discipline": "Direito Constitucional", "articles": []},
    "codigo_penal": {"title": "Código Penal", "law": "Decreto-Lei nº 2.848/1940", "discipline": "Direito Penal", "articles": []},
    "cpp": {"title": "Código de Processo Penal", "law": "Decreto-Lei nº 3.689/1941", "discipline": "Processo Penal", "articles": []},
    "clt_trabalho": {"title": "CLT (Direito do Trabalho)", "law": "Decreto-Lei nº 5.452/1943", "discipline": "Direito do Trabalho", "articles": []},
    "clt_processo_trabalho": {"title": "CLT (Processo do Trabalho)", "law": "Decreto-Lei nº 5.452/1943", "discipline": "Processo do Trabalho", "articles": []},
    "ctn": {"title": "Código Tributário Nacional", "law": "Lei nº 5.172/1966", "discipline": "Direito Tributário", "articles": []},
    "codigo_civil": {"title": "Código Civil", "law": "Lei nº 10.406/2002", "discipline": "Direito Civil", "articles": []},
    "codigo_civil_empresarial": {"title": "Código Civil (Empresarial)", "law": "Lei nº 10.406/2002", "discipline": "Direito Empresarial", "articles": []},
    "cpc": {"title": "Código de Processo Civil", "law": "Lei nº 13.105/2015", "discipline": "Processo Civil", "articles": []},
}

for (p1, tidx), key in TABLE_MAP.items():
    page = doc[p1 - 1]
    tables = list(page.find_tables())
    if tidx >= len(tables):
        print(f"WARNING: page {p1} table {tidx} not found (len={len(tables)})")
        continue
    raw_rows = tables[tidx].extract()
    seen = set(SECTIONS[key]["articles"])
    for row in raw_rows:
        for cell in row:
            if not cell:
                continue
            txt = re.sub(r"\s+", " ", cell).strip()
            if not txt:
                continue
            # Normalize "Art. 457- A" -> "Art. 457-A"
            txt = re.sub(r"-\s+([A-Z])", r"-\1", txt)
            if txt not in seen:
                seen.add(txt)
                SECTIONS[key]["articles"].append(txt)

out_path = os.path.join(OUT_DIR, "pdf_articles.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(SECTIONS, f, ensure_ascii=False, indent=2)

total = 0
for k, v in SECTIONS.items():
    print(f"{k:28s}: {len(v['articles']):4d} artigos")
    total += len(v["articles"])
print(f"TOTAL ÚNICOS: {total}")
