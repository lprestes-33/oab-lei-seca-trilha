import { X, Target, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react'

const FGV_RANKINGS = [
  {
    area: 'Direito Penal (FGV)',
    items: [
      ['Do Crime / Teoria do Crime (Parte Geral)', '37,23%'],
      ['Crimes contra a Administração Pública (Func. Público)', '26,60%'],
      ['Aplicação da Lei Penal e Disposições Preliminares', '13,83%'],
      ['Crimes praticados por Particular contra a Adm.', '8,51%'],
    ],
  },
  {
    area: 'Direito Civil (FGV)',
    items: [
      ['Responsabilidade Civil', '18,02%'],
      ['Fatos Jurídicos / Negócio Jurídico / Defeitos', '17,12%'],
      ['Pessoa Natural e Direitos da Personalidade', '16,22%'],
      ['Obrigações: Adimplemento e Inadimplemento', '13,51%'],
      ['Bens', '11,71%'],
    ],
  },
  {
    area: 'Direito Constitucional (FGV)',
    items: [
      ['Administração Pública (Art. 37+)', '16,54%'],
      ['Direitos e Deveres Individuais e Coletivos (Art. 5º)', '10,28%'],
      ['Poder Legislativo', '10,13%'],
      ['Organização Político-Administrativa do Estado', '9,99%'],
      ['Poder Judiciário', '8,64%'],
      ['Controle de Constitucionalidade', '5,66%'],
    ],
  },
  {
    area: 'Direito Tributário (FGV)',
    items: [
      ['Impostos de Competência dos Estados', '12,14%'],
      ['Extinção do Crédito e Repetição de Indébito', '11,56%'],
      ['Competência Tributária e Impostos da União', '9,83%'],
      ['Limitações ao Poder de Tributar (Princípios)', '8,67%'],
      ['Suspensão e Exclusão do Crédito', '8,09%'],
    ],
  },
  {
    area: 'Direito Empresarial (FGV)',
    items: [
      ['Sociedade Anônima (Parte I)', '19,30%'],
      ['Teoria da Empresa e Empresário', '14,04%'],
      ['Títulos de Crédito em Espécie (Letra, Nota, Cheque)', '12,28%'],
      ['Direito Societário (Classificação / Simples / Ltda.)', '19,30%'],
      ['Falência e Recuperação Judicial', '17,54%'],
    ],
  },
]

export function StrategyModal({ open, onClose }) {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Target size={22} color="#f59e0b" />
            <h2 style={{ margin: 0, fontSize: 19 }}>Estratégia OAB 1ª Fase — Raio-X FGV</h2>
          </div>
          <button className="btn" onClick={onClose} aria-label="Fechar">
            <X size={16} /> Fechar
          </button>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 0 }}>
          Trilha estruturada cruzando a meta oficial de 1.564 artigos com os dados de incidência da banca <strong>FGV</strong> (<em>FGVExtrategi</em>) e o peso das disciplinas na 1ª Fase da OAB.
        </p>

        <div className="insight-box insight-comment" style={{ marginBottom: 14 }}>
          <div className="insight-label" style={{ color: '#a5b4fc' }}>
            <TrendingUp size={14} /> Ordem Otimizada da Trilha (Maior ROI para 40+ acertos)
          </div>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13 }}>
            <li><strong>Fase 1 — Base de Ouro:</strong> Ética Profissional (Estatuto, CED e Regulamento Geral = 8 questões literais!) + Constituição Federal.</li>
            <li><strong>Fase 2 — Núcleo Duro:</strong> Direito Civil, Processo Civil, Direito Penal e Processo Penal (maior volume de questões da prova).</li>
            <li><strong>Fase 3 — Pontos Estratégicos:</strong> Trabalho &amp; Processo do Trabalho (muito literais na CLT) + Tributário (apenas 43 artigos no CTN!) + Empresarial.</li>
          </ul>
        </div>

        <div className="insight-box insight-fgv" style={{ marginBottom: 16 }}>
          <div className="insight-label" style={{ color: '#fbbf24' }}>
            <AlertTriangle size={14} /> Como Vencer a Banca FGV na 1ª Fase
          </div>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13 }}>
            <li>Mais de <strong>60% da prova</strong> é resolvida com o domínio da lei seca literal e suas exceções.</li>
            <li>A FGV cobra <strong>casos práticos</strong> aplicando a regra + exceção do parágrafo ou inciso (ex.: prazos, quóruns, competências e "salvo se").</li>
            <li>Não trave em questões super complexas (&lt;5% da prova): resolva primeiro as diretas ao ponto, elimine as obviamente erradas e volte depois com calma.</li>
            <li>Comece sempre pelos artigos marcados como <strong>Essencial FGV</strong> dentro de cada disciplina antes de avançar para os complementares.</li>
          </ul>
        </div>

        <h3 style={{ fontSize: 15, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          <CheckCircle2 size={16} color="#10b981" /> Incidência Histórica FGV por Assunto
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10 }}>
          {FGV_RANKINGS.map((block) => (
            <div key={block.area} className="progress-card" style={{ padding: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8, color: '#e2e8f0' }}>{block.area}</div>
              {block.items.map(([label, pct]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12, padding: '3px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', color: '#34d399', fontWeight: 600 }}>{pct}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
