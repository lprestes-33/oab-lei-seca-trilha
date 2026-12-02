import json
import os
import re
import fitz
from bs4 import BeautifulSoup

BASE_DIR = r"C:\Users\luan-\.gemini\antigravity\scratch\oab-lei-seca-trilha\scripts"
RAW_DIR = os.path.join(BASE_DIR, "raw_laws")
PDF_ARTICLES_PATH = os.path.join(BASE_DIR, "pdf_articles.json")

with open(PDF_ARTICLES_PATH, "r", encoding="utf-8") as f:
    SECTIONS = json.load(f)

def norm_art_key(s):
    s = s.strip()
    s = re.sub(r"^Art\.?\s*", "", s, flags=re.IGNORECASE)
    # Remove ordinal symbols º, °, o after digits, and dots in thousands like 1.001 -> 1001
    s = re.sub(r"(\d+)\.(\d{3})", r"\1\2", s)
    s = re.sub(r"[º°]", "", s)
    s = re.sub(r"^(\d+)o\b", r"\1", s)
    s = re.sub(r"\s+", "", s)
    return s.upper()

def clean_html_and_extract_articles(html_path):
    raw_bytes = open(html_path, "rb").read()
    # Try utf-8 first, fallback to windows-1252
    for enc in ("utf-8", "cp1252", "latin-1"):
        try:
            html = raw_bytes.decode(enc)
            if "Art." in html:
                break
        except UnicodeDecodeError:
            continue
    soup = BeautifulSoup(html, "html.parser")
    # Remove revoked text
    for tag in soup.find_all(["strike", "s", "del", "script", "style"]):
        tag.decompose()
    for tag in soup.find_all(style=re.compile(r"line-through", re.I)):
        tag.decompose()

    # Extract <p> blocks (or fallback to full text lines if < 20 <p> tags)
    blocks = []
    for p in soup.find_all("p"):
        txt = re.sub(r"\s+", " ", p.get_text(" ", strip=True)).strip()
        if txt:
            # Normalize "Art. 1 o " -> "Art. 1o " and "Art . 195" -> "Art. 195"
            txt = re.sub(r"^Art\s*\.\s*\.?\s*", "Art. ", txt, flags=re.I)
            txt = re.sub(r"^(Art\.\s*\d+(?:\.\d{3})?)\s+([º°o])\b", r"\1\2", txt)
            blocks.append(txt)

    if len(blocks) < 20:
        txt = soup.get_text("\n")
        for line in txt.splitlines():
            line = re.sub(r"\s+", " ", line).strip()
            if line:
                line = re.sub(r"^Art\s*\.\s*\.?\s*", "Art. ", line, flags=re.I)
                line = re.sub(r"^(Art\.\s*\d+(?:\.\d{3})?)\s+([º°o])\b", r"\1\2", line)
                blocks.append(line)

    articles = extract_from_blocks(blocks)

    # Fallback on full plain text for articles placed directly in <font>/<body> (e.g. cp.htm, ctn.htm)
    plain = soup.get_text("\n")
    plain_lines = []
    for line in plain.splitlines():
        line = re.sub(r"\s+", " ", line).strip()
        if not line:
            continue
        line = re.sub(r"^Art\s*\.\s*\.?\s*", "Art. ", line, flags=re.I)
        line = re.sub(r"^(Art\.\s*\d+(?:\.\d{3})?)\s+([º°o])\b", r"\1\2", line)
        # Merge if previous line was just "Art. 123" or "Art."
        if plain_lines and re.match(r"^Art\.?\s*\d*[º°o]?$", plain_lines[-1], re.I):
            plain_lines[-1] += " " + line
        else:
            plain_lines.append(line)
    fallback_articles = extract_from_blocks(plain_lines)
    for k, v in fallback_articles.items():
        if k not in articles:
            articles[k] = v

    return articles

def extract_from_blocks(blocks):
    articles = {}
    current_key = None
    current_lines = []
    art_re = re.compile(r"^Art\s*\.?\s*\.?\s*(\d+(?:\.\d{3})?[º°o]?(?:-[A-Za-z0-9]+)?)\s*(?:[-–—.]\s*|\s+)(.*)$")

    for blk in blocks:
        # Skip structural headers when accumulating? Keep it simple: stop/ignore pure CAPÍTULO/SEÇÃO/TÍTULO/LIVRO lines
        if re.match(r"^(LIVRO|TÍTULO|CAPÍTULO|SEÇÃO|SUBSEÇÃO)\s+[IVXLCDM]+", blk):
            continue
        m = art_re.match(blk)
        if m:
            if current_key is not None:
                # Only keep first or longest? Usually first is the main article, unless duplicate
                text_joined = "\n".join(current_lines).strip()
                if current_key not in articles or len(text_joined) > len(articles[current_key]):
                    articles[current_key] = text_joined
            num_part = m.group(1)
            current_key = norm_art_key(num_part)
            current_lines = [blk]
        else:
            if current_key is not None:
                # Stop at signature/promulgation footer
                if re.match(r"^(Brasília,|Este texto não substitui)", blk):
                    text_joined = "\n".join(current_lines).strip()
                    if current_key not in articles or len(text_joined) > len(articles[current_key]):
                        articles[current_key] = text_joined
                    current_key = None
                    current_lines = []
                else:
                    current_lines.append(blk)

    if current_key is not None:
        text_joined = "\n".join(current_lines).strip()
        if current_key not in articles or len(text_joined) > len(articles[current_key]):
            articles[current_key] = text_joined
    return articles

def extract_from_pdf(pdf_path):
    doc = fitz.open(pdf_path)
    blocks = []
    for page in doc:
        txt = page.get_text()
        for line in txt.splitlines():
            line = re.sub(r"\s+", " ", line).strip()
            if line and not re.match(r"^\d+$", line):
                blocks.append(line)
    # Merge wrapped lines that don't start with Art., §, Parágrafo, I -, II -, etc.
    merged = []
    for line in blocks:
        if re.match(r"^(Art\.|§|Parágrafo|[IVXLCDM]+\s*[-–]|[a-z]\)|CAPÍTULO|TÍTULO|SEÇÃO)", line):
            merged.append(line)
        elif merged:
            merged[-1] += " " + line
        else:
            merged.append(line)
    return extract_from_blocks(merged)

LAW_SOURCES = {
    "estatuto_oab": ("html", "estatuto_oab.htm"),
    "codigo_etica": ("html", "codigo_etica_2015.html"),
    "regulamento_oab": ("pdf", "regulamento_oab.pdf"),
    "constituicao_federal": ("html", "cf88.htm"),
    "codigo_penal": ("html", "cp.htm"),
    "cpp": ("html", "cpp.htm"),
    "clt_trabalho": ("html", "clt.htm"),
    "clt_processo_trabalho": ("html", "clt.htm"),
    "ctn": ("html", "ctn.htm"),
    "codigo_civil": ("html", "cc.htm"),
    "codigo_civil_empresarial": ("html", "cc.htm"),
    "cpc": ("html", "cpc.htm"),
}

parsed_cache = {}
for sec_key, (kind, fname) in LAW_SOURCES.items():
    if fname not in parsed_cache:
        fpath = os.path.join(RAW_DIR, fname)
        if kind == "html":
            parsed_cache[fname] = clean_html_and_extract_articles(fpath)
        else:
            parsed_cache[fname] = extract_from_pdf(fpath)
        print(f"Parsed {fname}: {len(parsed_cache[fname])} articles indexed")

output = {}
total_found = 0
total_missing = 0
for sec_key, sec_data in SECTIONS.items():
    fname = LAW_SOURCES[sec_key][1]
    law_dict = parsed_cache[fname]
    items = []
    missing = []
    for art_label in sec_data["articles"]:
        if "-" in art_label and " - " in art_label:
            # Range like "Art. 421 - 742"
            items.append({
                "label": art_label,
                "key": art_label,
                "literal_text": f"[Bloco de artigos: {art_label} do {sec_data['title']}]",
                "is_range": True,
            })
            continue
        k = norm_art_key(art_label)
        txt = law_dict.get(k)
        if txt:
            total_found += 1
        else:
            total_missing += 1
            missing.append(art_label)
            txt = ""
        items.append({
            "label": art_label,
            "key": k,
            "literal_text": txt,
            "is_range": False,
        })
    output[sec_key] = {
        "title": sec_data["title"],
        "law": sec_data["law"],
        "discipline": sec_data["discipline"],
        "items": items,
    }
    print(f"Matched {sec_key:26s}: {len(items)-len(missing):3d}/{len(items):3d} (missing: {missing[:10]})")

print(f"\nTOTAL FOUND: {total_found}, TOTAL MISSING: {total_missing}")
with open(os.path.join(BASE_DIR, "parsed_articles.json"), "w", encoding="utf-8") as f:
    json.dump(output, f, ensure_ascii=False, indent=2)
