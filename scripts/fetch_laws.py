import os
import urllib.request

RAW_DIR = r"C:\Users\luan-\.gemini\antigravity\scratch\oab-lei-seca-trilha\scripts\raw_laws"
os.makedirs(RAW_DIR, exist_ok=True)

SOURCES = {
    "estatuto_oab.htm": "https://www.planalto.gov.br/ccivil_03/leis/l8906.htm",
    "cf88.htm": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicaocompilado.htm",
    "cp.htm": "https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm",
    "cpp.htm": "https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689compilado.htm",
    "clt.htm": "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm",
    "ctn.htm": "https://www.planalto.gov.br/ccivil_03/leis/l5172compilado.htm",
    "cc.htm": "https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm",
    "cpc.htm": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm",
    "codigo_etica.pdf": "https://www.oab.org.br/Content/pdf/LegislacaoOab/codigodeetica.pdf",
    "regulamento_oab.pdf": "https://www.oab.org.br/Content/pdf/LegislacaoOab/regulamentogeral.pdf",
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
}

for fname, url in SOURCES.items():
    out_path = os.path.join(RAW_DIR, fname)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
        print(f"SKIP (cached): {fname}")
        continue
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
        with open(out_path, "wb") as f:
            f.write(data)
        print(f"OK {fname}: {len(data)/1024:.1f} KB")
    except Exception as e:
        print(f"ERR {fname} ({url}): {e}")
