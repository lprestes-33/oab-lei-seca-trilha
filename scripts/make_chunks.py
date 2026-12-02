import json
import os

BASE_DIR = r"C:\Users\luan-\.gemini\antigravity\scratch\oab-lei-seca-trilha\scripts"
CHUNKS_DIR = os.path.join(BASE_DIR, "chunks")
os.makedirs(CHUNKS_DIR, exist_ok=True)

with open(os.path.join(BASE_DIR, "parsed_articles.json"), "r", encoding="utf-8") as f:
    data = json.load(f)

# FGV incidence context from FGVExtrategi.pdf + OAB 1a Fase weights
FGV_CONTEXT = {
    "estatuto_oab": "Ética Profissional (~10% da prova OAB, 8 questões). Prioridade máxima: Direitos e Prerrogativas (arts. 6-7B), Inscrição/Incompatibilidades/Impedimentos (arts. 8-30), Sociedade/Honorários (arts. 15-26), Infrações e Sanções Disciplinares (arts. 34-43), Processo Disciplinar (arts. 70-77).",
    "codigo_etica": "Ética Profissional (CED Res. 02/2015). FGV cobra muito: Sigilo profissional, Publicidade profissional (arts. 39-47), Honorários advocatícios (arts. 48-54), Relações com cliente e conflito de interesses (arts. 9-26), Advocacia pro bono (art. 30), Processo Disciplinar/TED.",
    "regulamento_oab": "Ética Profissional (Regulamento Geral). FGV cobra: Atos privativos, Estagiário (arts. 27-31), Advocacia pública, Eleições e Órgãos da OAB (Conselho Federal/Seccional/Subseções/CAAs), Conferência Nacional, Inscrição suplementar/transferência.",
    "constituicao_federal": "FGVExtrategi: Administração Pública (16,54% - art. 37+), Direitos e Deveres Individuais/Coletivos (10,28% - art. 5), Poder Legislativo (10,13% - arts. 44-69), Organização do Estado (9,99% - arts. 18-36), Poder Judiciário (8,64% - arts. 92-126), Controle de Constitucionalidade (5,66% - arts. 97, 102-103), Princípios Fundamentais (5,66% - arts. 1-4), Nacionalidade/Direitos Políticos (arts. 12-17).",
    "codigo_penal": "FGVExtrategi: Do Crime/Teoria do Crime Parte I (37,23% - arts. 13-31: dolo, culpa, tentativa, desistência, arrependimento, erro, excludentes, concurso de pessoas), Crimes contra a Administração Pública (26,60% + 8,51% = 35,11% - arts. 312-359), Aplicação da Lei Penal (13,83% - arts. 1-12), Crimes contra a Pessoa/Vida/Honra (arts. 121-150), Patrimônio (arts. 155-183), Dignidade Sexual (arts. 213+), Fé Pública (arts. 289+).",
    "cpp": "OAB 1ª Fase FGV: Inquérito Policial (arts. 4-23), Ação Penal (arts. 24-62), Competência (arts. 69-91), Provas e Interrogatório (arts. 155-250), Prisões e Medidas Cautelares (arts. 282-350), Procedimentos e Citação (arts. 351-405).",
    "clt_trabalho": "OAB 1ª Fase FGV: Relação de Emprego/Grupo Econômico/Sucessão (arts. 2-11A), Duração do Trabalho/Horas Extras/Teletrabalho (arts. 58-75), Férias (arts. 129-153), Proteção à Maternidade/Menor (arts. 388-413), Contrato de Trabalho/Alteração/Suspensão/Interrupção/Justa Causa/Rescisão (arts. 442-486), Sindical/Greve (arts. 511-610).",
    "clt_processo_trabalho": "OAB 1ª Fase FGV: Prescrição/Honorários/Responsabilidade por Dano Processual (arts. 11-A, 790-793D), Competência Territorial (art. 651), Rito Sumaríssimo (arts. 852-A a 852-I), Audiência/Revelia/Provas (arts. 813-852), Execução Trabalhista (arts. 876-892), Recursos Trabalhistas/RO/RR/Embargos/Agravo (arts. 893-899).",
    "ctn": "FGVExtrategi: Impostos Estaduais (12,14%), Extinção do Crédito e Repetição de Indébito (11,56% - arts. 156-174), Competência e Impostos da União (9,83% - arts. 6-8), Limitações/Princípios/Imunidades (8,67% + 7,51% - arts. 9-15), Suspensão e Exclusão do Crédito (8,09% - arts. 151-182), Garantias/Privilégios/Administração (8,09%), Responsabilidade Tributária (6,36% - arts. 128-138), Obrigação/Lançamento (arts. 113-150).",
    "codigo_civil": "FGVExtrategi: Responsabilidade Civil (18,02%), Negócio Jurídico/Fatos Jurídicos/Defeitos/Nulidades (17,12% - arts. 104-184), Pessoa Natural/Capacidade/Personalidade (16,22% - arts. 1-21), Obrigações/Adimplemento/Inadimplemento (13,51%), Bens (11,71%), Prescrição e Decadência (5,41%), Pessoa Jurídica (4,50% - arts. 40-69), Contratos/Família/Sucessões/Reais (arts. 583+, 1200+, 1328+).",
    "codigo_civil_empresarial": "FGVExtrategi: Teoria da Empresa/Empresário/Estabelecimento (14,04% - arts. 966-980A, 1142-1195), Títulos de Crédito no CC (8,77% - arts. 887-926), Direito Societário/Sociedade Simples/Limitada (10,53% + 8,77% - arts. 981-1141), Desconsideração PJ (5,26% - art. 50), Contratos Empresariais (3,51%).",
    "cpc": "OAB 1ª Fase FGV: Competência/Cooperação (arts. 42-69), Amicus Curiae/Juiz/Auxiliares (arts. 138-145), Petição Inicial/Improcedência Liminar/Contestação/Audiência (arts. 319-346), Julgamento Antecipado/Saneamento/Provas (arts. 354-484), Sentença e Coisa Julgada (arts. 485-508), Recursos: Apelação, Agravo de Instrumento, Embargos, REsp/RE (arts. 994-1035).",
}

CHUNK_SIZE = 40
manifest = []
chunk_idx = 0

for sec_key, sec_val in data.items():
    items = sec_val["items"]
    for i in range(0, len(items), CHUNK_SIZE):
        batch = items[i:i + CHUNK_SIZE]
        # Truncate very long literal_text to 1200 chars in chunk prompt so agent stays fast
        compact_items = []
        for it in batch:
            lt = it["literal_text"]
            if len(lt) > 1200:
                lt = lt[:1200] + " [...]"
            compact_items.append({
                "key": it["key"],
                "label": it["label"],
                "text": lt,
            })
        chunk_obj = {
            "section": sec_key,
            "title": sec_val["title"],
            "discipline": sec_val["discipline"],
            "fgv_context": FGV_CONTEXT[sec_key],
            "items": compact_items,
        }
        cname = f"chunk_{chunk_idx:03d}_{sec_key}.json"
        cpath = os.path.join(CHUNKS_DIR, cname)
        with open(cpath, "w", encoding="utf-8") as f:
            json.dump(chunk_obj, f, ensure_ascii=False)
        manifest.append({"chunk_id": chunk_idx, "file": cpath, "section": sec_key, "count": len(compact_items)})
        chunk_idx += 1

with open(os.path.join(BASE_DIR, "chunks_manifest.json"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

print(f"Created {len(manifest)} chunks in {CHUNKS_DIR}")
