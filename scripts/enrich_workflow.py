import json
import os

BASE_DIR = r"C:\Users\luan-\.gemini\antigravity\scratch\oab-lei-seca-trilha\scripts"
ENRICHED_DIR = os.path.join(BASE_DIR, "enriched")
os.makedirs(ENRICHED_DIR, exist_ok=True)

with open(os.path.join(BASE_DIR, "chunks_manifest.json"), "r", encoding="utf-8") as f:
    manifest = json.load(f)

SCHEMA = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "key": {"type": "string"},
                    "priority": {"type": "integer", "enum": [1, 2, 3]},
                    "topic": {"type": "string"},
                    "commentary": {"type": "string"},
                    "fgv_x": {"type": "string"},
                },
                "required": ["key", "priority", "topic", "commentary", "fgv_x"],
            },
        }
    },
    "required": ["items"],
}

async def process_chunk(c):
    cid = c["chunk_id"]
    out_file = os.path.join(ENRICHED_DIR, f"chunk_{cid:03d}.json")
    if os.path.exists(out_file):
        with open(out_file, "r", encoding="utf-8") as f:
            return json.load(f)

    prompt = (
        f"Especialista OAB 1a Fase FGV: processar chunk {cid:03d} ({c['section']}, {c['count']} artigos).\n"
        f"1. Leia o arquivo `{c['file']}` com `read_file`.\n"
        f"2. Para CADA item em `items` (mantenha exatamente o mesmo `key` e a mesma quantidade: {c['count']} itens), gere em português:\n"
        f"   - `priority`: 1 (Essencial FGV — núcleo mais cobrado segundo `fgv_context` e histórico OAB 1ª Fase), 2 (Alta Incidência / pegadinha recorrente) ou 3 (Complementar).\n"
        f"   - `topic`: tema curto (2 a 5 palavras, ex: 'Prerrogativas do Advogado').\n"
        f"   - `commentary`: comentário breve de especialista em OAB 1ª Fase (1 a 2 frases objetivas explicando o sentido prático do artigo).\n"
        f"   - `fgv_x`: O 'X da questão' na OAB FGV 1ª Fase (1 a 2 frases diretas com a regra-chave, prazo, exceção ou pegadinha clássica que a FGV usa nas alternativas; se o artigo for revogado/inexistente, informe isso claramente).\n"
        f"3. Retorne o resultado chamando `finish` com `{{\"items\": [...]}}`."
    )
    res = await agent(
        prompt=prompt,
        schema=SCHEMA,
        role=f"OAB Chunk {cid:03d} ({c['section']})",
        type_name="self",
        model="flash",
    )
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(res, f, ensure_ascii=False)
    log(f"Chunk {cid:03d} ({c['section']}): {len(res.get('items', []))} items")
    return res

phase("Batch 1 (chunks 0-21)")
await parallel(manifest[:22], process_chunk)

phase("Batch 2 (chunks 22-43)")
await parallel(manifest[22:], process_chunk)

print("ALL_CHUNKS_DONE", len(manifest))
