import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Cloud,
  Compass,
  Flame,
  Headphones,
  Menu,
  Play,
  Search,
  Star,
  Target,
  Volume2,
  X,
  RotateCcw,
} from 'lucide-react'
import { useSpeech } from './hooks/useSpeech'
import { AudioPlayerBar } from './components/AudioPlayerBar'
import { StrategyModal } from './components/StrategyModal'
import { SyncModal } from './components/SyncModal'
import { findOrFetchGist, saveGistState } from './utils/gistSync'

const PHASES = [
  {
    name: 'Fase 1 · Base de Ouro (Maior ROI)',
    sections: ['estatuto_oab', 'codigo_etica', 'regulamento_oab', 'constituicao_federal'],
  },
  {
    name: 'Fase 2 · Núcleo Duro (Maior Peso)',
    sections: ['codigo_civil', 'cpc', 'codigo_penal', 'cpp'],
  },
  {
    name: 'Fase 3 · Pontos Estratégicos',
    sections: ['clt_trabalho', 'clt_processo_trabalho', 'ctn', 'codigo_civil_empresarial'],
  },
]

const PRIORITY_META = {
  1: { label: 'Essencial FGV', cls: 'badge-p1' },
  2: { label: 'Alta Incidência', cls: 'badge-p2' },
  3: { label: 'Complementar', cls: 'badge-p3' },
}

const PAGE_SIZE = 25

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] = useState('estatuto_oab')
  const [filterMode, setFilterMode] = useState('all') // all | p1 | p2 | p3 | pending | fav
  const [sortMode, setSortMode] = useState('fgv') // fgv | numeric
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [strategyOpen, setStrategyOpen] = useState(false)
  const [syncOpen, setSyncOpen] = useState(false)
  const [autoAdvance, setAutoAdvance] = useState(true)

  const [syncConfig, setSyncConfig] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('oab_sync_config_v1') || '{"token":"","gistId":""}')
    } catch {
      return { token: '', gistId: '' }
    }
  })
  const [syncStatus, setSyncStatus] = useState('idle') // idle | syncing | synced | error
  const [syncError, setSyncError] = useState('')
  const [lastSyncedAt, setLastSyncedAt] = useState(null)
  const skipNextPushRef = useRef(false)

  const [completed, setCompleted] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('oab_completed_v1') || '{}')
    } catch {
      return {}
    }
  })

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('oab_favorites_v1') || '{}')
    } catch {
      return {}
    }
  })

  const speech = useSpeech()

  useEffect(() => {
    fetch('./data/articles.json')
      .then((r) => {
        if (!r.ok) throw new Error('Falha ao carregar base de artigos.')
        return r.json()
      })
      .then((json) => setData(json))
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    localStorage.setItem('oab_completed_v1', JSON.stringify(completed))
  }, [completed])

  useEffect(() => {
    localStorage.setItem('oab_favorites_v1', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem('oab_sync_config_v1', JSON.stringify(syncConfig))
  }, [syncConfig])

  const performSync = useCallback(
    async (cfg = syncConfig, pushLocalFirst = false) => {
      if (!cfg?.token) return
      setSyncStatus('syncing')
      setSyncError('')
      try {
        const { gistId, data: remote } = await findOrFetchGist(cfg.token, cfg.gistId)
        const mergedCompleted = { ...(remote?.completed || {}), ...completed }
        const mergedFavorites = { ...(remote?.favorites || {}), ...favorites }

        if (remote && !pushLocalFirst) {
          skipNextPushRef.current = true
          setCompleted(mergedCompleted)
          setFavorites(mergedFavorites)
        }

        const payload = {
          completed: mergedCompleted,
          favorites: mergedFavorites,
          updatedAt: new Date().toISOString(),
        }
        const savedId = await saveGistState(cfg.token, gistId || cfg.gistId, payload)
        if (savedId && savedId !== cfg.gistId) {
          setSyncConfig((prev) => ({ ...prev, gistId: savedId }))
        }
        setSyncStatus('synced')
        setLastSyncedAt(Date.now())
      } catch (err) {
        setSyncStatus('error')
        setSyncError(err.message || 'Erro ao sincronizar')
      }
    },
    [syncConfig, completed, favorites],
  )

  // Initial pull on app open when sync is configured
  useEffect(() => {
    if (syncConfig.token) {
      performSync(syncConfig, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced auto-push whenever completed or favorites change
  useEffect(() => {
    if (!syncConfig.token) return
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false
      return
    }
    const timer = setTimeout(async () => {
      setSyncStatus('syncing')
      setSyncError('')
      try {
        const savedId = await saveGistState(syncConfig.token, syncConfig.gistId, {
          completed,
          favorites,
          updatedAt: new Date().toISOString(),
        })
        if (savedId && savedId !== syncConfig.gistId) {
          setSyncConfig((prev) => ({ ...prev, gistId: savedId }))
        }
        setSyncStatus('synced')
        setLastSyncedAt(Date.now())
      } catch (err) {
        setSyncStatus('error')
        setSyncError(err.message || 'Erro ao salvar na nuvem')
      }
    }, 1200)
    return () => clearTimeout(timer)
  }, [completed, favorites, syncConfig])

  const totalStats = useMemo(() => {
    if (!data) return { total: 0, done: 0, p1Total: 0, p1Done: 0 }
    let total = 0
    let done = 0
    let p1Total = 0
    let p1Done = 0
    for (const secKey of Object.keys(data)) {
      for (const it of data[secKey].items) {
        total += 1
        const uid = `${secKey}:${it.key}`
        if (completed[uid]) done += 1
        if (it.priority === 1) {
          p1Total += 1
          if (completed[uid]) p1Done += 1
        }
      }
    }
    return { total, done, p1Total, p1Done }
  }, [data, completed])

  const currentSectionData = data?.[activeSection]

  const orderedItems = useMemo(() => {
    if (!currentSectionData) return []
    const items = currentSectionData.items.map((it, idx) => ({
      ...it,
      uid: `${activeSection}:${it.key}`,
      origIndex: idx,
    }))
    if (sortMode === 'fgv') {
      items.sort((a, b) => a.priority - b.priority || a.origIndex - b.origIndex)
    }
    return items
  }, [currentSectionData, activeSection, sortMode])

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orderedItems.filter((it) => {
      if (filterMode === 'p1' && it.priority !== 1) return false
      if (filterMode === 'p2' && it.priority !== 2) return false
      if (filterMode === 'p3' && it.priority !== 3) return false
      if (filterMode === 'pending' && completed[it.uid]) return false
      if (filterMode === 'fav' && !favorites[it.uid]) return false
      if (q) {
        const hay = `${it.label} ${it.topic} ${it.literal_text} ${it.commentary} ${it.fgv_x}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [orderedItems, filterMode, search, completed, favorites])

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = useMemo(
    () => filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredItems, safePage],
  )

  const toggleDone = (uid) => {
    setCompleted((prev) => {
      const next = { ...prev }
      if (next[uid]) delete next[uid]
      else next[uid] = true
      return next
    })
  }

  const toggleFav = (uid) => {
    setFavorites((prev) => {
      const next = { ...prev }
      if (next[uid]) delete next[uid]
      else next[uid] = true
      return next
    })
  }

  const playArticle = (item, mode = 'full') => {
    const secTitle = currentSectionData?.title || ''
    let text = ''
    let label = `${secTitle} · ${item.label}`
    if (mode === 'literal') {
      text = `${item.label} do ${secTitle}. ${item.literal_text}`
      label += ' (Lei Seca)'
    } else if (mode === 'fgv') {
      text = `${item.label}. Comentário: ${item.commentary}. X da questão FGV: ${item.fgv_x}`
      label += ' (X da Questão)'
    } else {
      text = `${item.label} do ${secTitle}. ${item.literal_text}. Comentário do especialista OAB: ${item.commentary}. X da questão FGV: ${item.fgv_x}`
    }

    const idx = filteredItems.findIndex((x) => x.uid === item.uid)
    const nextItem = idx >= 0 && idx + 1 < filteredItems.length ? filteredItems[idx + 1] : null

    speech.speak({
      id: item.uid,
      label,
      text,
      onEnd: () => {
        if (autoAdvance && nextItem) {
          playArticle(nextItem, mode)
        }
      },
    })
  }

  const jumpToNextPending = () => {
    const idx = orderedItems.findIndex((it) => !completed[it.uid])
    if (idx === -1) return
    setFilterMode('all')
    setSearch('')
    const targetPage = Math.floor(idx / PAGE_SIZE) + 1
    setPage(targetPage)
    const target = orderedItems[idx]
    setTimeout(() => {
      const el = document.getElementById(`card-${target.uid}`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
  }

  if (error) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <h2>Erro ao carregar dados</h2>
        <p style={{ color: 'var(--text-muted)' }}>{error}</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
        Carregando trilha estratégica OAB 1ª Fase (1.564 artigos)...
      </div>
    )
  }

  const pctTotal = totalStats.total ? Math.round((totalStats.done / totalStats.total) * 100) : 0
  const pctP1 = totalStats.p1Total ? Math.round((totalStats.p1Done / totalStats.p1Total) * 100) : 0

  return (
    <div className="app-shell">
      {sidebarOpen && <div className="mobile-backdrop" onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-badge">OAB</div>
          <div>
            <h1>Trilha Lei Seca FGV</h1>
            <span>1ª Fase · {totalStats.total} artigos</span>
          </div>
          {sidebarOpen && (
            <button onClick={() => setSidebarOpen(false)} style={{ marginLeft: 'auto' }}>
              <X size={18} />
            </button>
          )}
        </div>

        <div className="progress-card">
          <div className="progress-row">
            <span>Progresso Geral</span>
            <strong>
              {totalStats.done}/{totalStats.total} ({pctTotal}%)
            </strong>
          </div>
          <div className="progress-bar" style={{ marginBottom: 10 }}>
            <div className="progress-fill" style={{ width: `${pctTotal}%` }} />
          </div>
          <div className="progress-row" style={{ marginBottom: 4 }}>
            <span style={{ color: '#fca5a5' }}>Núcleo Essencial FGV</span>
            <strong>
              {totalStats.p1Done}/{totalStats.p1Total} ({pctP1}%)
            </strong>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${pctP1}%`, background: 'linear-gradient(90deg, #ef4444, #f59e0b)' }}
            />
          </div>
        </div>

        {PHASES.map((phase) => (
          <div key={phase.name} className="phase-group">
            <div className="phase-label">{phase.name}</div>
            {phase.sections.map((secKey) => {
              const sec = data[secKey]
              if (!sec) return null
              const doneInSec = sec.items.filter((it) => completed[`${secKey}:${it.key}`]).length
              return (
                <button
                  key={secKey}
                  className={`nav-item ${activeSection === secKey ? 'active' : ''}`}
                  onClick={() => {
                    setActiveSection(secKey)
                    setPage(1)
                    setSidebarOpen(false)
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {sec.title}
                  </span>
                  <span className="nav-count">
                    {doneInSec}/{sec.items.length}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </aside>

      <main className="main">
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              className="btn"
              onClick={() => setSidebarOpen(true)}
              style={{ display: 'inline-flex' }}
              aria-label="Abrir menu de trilhas"
            >
              <Menu size={17} /> Trilhas
            </button>
            <button className="btn btn-primary" onClick={jumpToNextPending}>
              <Compass size={16} /> Continuar Trilha
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn ${syncConfig.token ? 'btn-success' : ''}`}
              onClick={() => setSyncOpen(true)}
              title="Sincronizar progresso entre dispositivos"
            >
              <Cloud size={16} />
              {syncStatus === 'syncing'
                ? 'Sincronizando...'
                : syncConfig.token
                  ? 'Sincronizado'
                  : 'Sincronizar'}
            </button>
            <button className="btn btn-accent" onClick={() => setStrategyOpen(true)}>
              <Target size={16} /> Estratégia FGV
            </button>
            <button
              className="btn"
              onClick={() => {
                if (window.confirm('Zerar todo o progresso marcado?')) {
                  setCompleted({})
                }
              }}
              title="Zerar progresso"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>

        {currentSectionData && (
          <div className="trail-header">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
              <div>
                <h2>{currentSectionData.title}</h2>
                <p>
                  {currentSectionData.law} · {currentSectionData.discipline} ·{' '}
                  <strong>{currentSectionData.items.length} artigos</strong> na trilha
                </p>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (pageItems.length) playArticle(pageItems[0], 'full')
                }}
              >
                <Headphones size={16} /> Ouvir Trilha em Áudio
              </button>
            </div>
          </div>
        )}

        <div className="controls-bar">
          <div className="search-box">
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Buscar por artigo (ex: Art. 7), tema, palavra da lei ou dica FGV..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>

          <select
            value={sortMode}
            onChange={(e) => {
              setSortMode(e.target.value)
              setPage(1)
            }}
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '8px 12px',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <option value="fgv">Ordem: Trilha Estratégica FGV</option>
            <option value="numeric">Ordem: Sequência do Código</option>
          </select>
        </div>

        <div className="controls-bar" style={{ marginTop: -8 }}>
          <div className="pill-group">
            {[
              ['all', `Todos (${orderedItems.length})`],
              ['p1', '🔥 Essencial FGV'],
              ['p2', '⚡ Alta Incidência'],
              ['p3', '📘 Complementar'],
              ['pending', '⏳ Pendentes'],
              ['fav', '⭐ Favoritos'],
            ].map(([key, label]) => (
              <button
                key={key}
                className={`pill ${filterMode === key ? 'active' : ''}`}
                onClick={() => {
                  setFilterMode(key)
                  setPage(1)
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="article-list">
          {pageItems.length === 0 ? (
            <div className="progress-card" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
              Nenhum artigo encontrado para este filtro.
            </div>
          ) : (
            pageItems.map((item, idx) => {
              const stepNum = (safePage - 1) * PAGE_SIZE + idx + 1
              const isDone = !!completed[item.uid]
              const isFav = !!favorites[item.uid]
              const isCurrentAudio = speech.currentId === item.uid
              const pMeta = PRIORITY_META[item.priority] || PRIORITY_META[2]

              return (
                <article
                  key={item.uid}
                  id={`card-${item.uid}`}
                  className={`article-card ${isDone ? 'done' : ''} ${isCurrentAudio ? 'playing' : ''}`}
                >
                  <div className="article-top">
                    <div className="article-title-wrap">
                      <span className="step-num">#{stepNum}</span>
                      <span className="art-name">{item.label}</span>
                      <span className={`badge ${pMeta.cls}`}>
                        {item.priority === 1 && <Flame size={11} style={{ marginRight: 3, verticalAlign: -1 }} />}
                        {pMeta.label}
                      </span>
                      {item.topic && <span className="topic-tag">{item.topic}</span>}
                    </div>

                    <button
                      onClick={() => toggleFav(item.uid)}
                      title={isFav ? 'Remover dos favoritos' : 'Favoritar para revisão'}
                      style={{ color: isFav ? '#fbbf24' : 'var(--text-muted)', padding: 4 }}
                    >
                      <Star size={18} fill={isFav ? '#fbbf24' : 'none'} />
                    </button>
                  </div>

                  <div className="literal-box">{item.literal_text || 'Redação não localizada na fonte oficial.'}</div>

                  <div className="insights-grid">
                    <div className="insight-box insight-comment">
                      <div className="insight-label" style={{ color: '#a5b4fc' }}>
                        <BookOpen size={13} /> Comentário Especialista OAB
                      </div>
                      <div>{item.commentary}</div>
                    </div>

                    <div className="insight-box insight-fgv">
                      <div className="insight-label" style={{ color: '#fbbf24' }}>
                        <Target size={13} /> O X da Questão (FGV 1ª Fase)
                      </div>
                      <div>{item.fgv_x}</div>
                    </div>
                  </div>

                  <div className="article-actions">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <button className="btn" onClick={() => playArticle(item, 'literal')}>
                        <Volume2 size={15} /> Ouvir Lei
                      </button>
                      <button className="btn btn-primary" onClick={() => playArticle(item, 'full')}>
                        <Play size={14} /> Ouvir Tudo
                      </button>
                      <button className="btn btn-accent" onClick={() => playArticle(item, 'fgv')}>
                        <Target size={14} /> Ouvir X FGV
                      </button>
                    </div>

                    <button
                      className={`btn ${isDone ? 'btn-success' : ''}`}
                      onClick={() => toggleDone(item.uid)}
                    >
                      {isDone ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                      {isDone ? 'Concluído' : 'Marcar concluído'}
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button className="btn" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Anterior
            </button>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Página <strong>{safePage}</strong> de <strong>{totalPages}</strong>
            </span>
            <button
              className="btn"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Próxima
            </button>
          </div>
        )}
      </main>

      <AudioPlayerBar speech={speech} autoAdvance={autoAdvance} setAutoAdvance={setAutoAdvance} />
      <StrategyModal open={strategyOpen} onClose={() => setStrategyOpen(false)} />
      <SyncModal
        open={syncOpen}
        onClose={() => setSyncOpen(false)}
        syncConfig={syncConfig}
        syncStatus={syncStatus}
        syncError={syncError}
        lastSyncedAt={lastSyncedAt}
        onConnect={(newCfg) => {
          setSyncConfig(newCfg)
          performSync(newCfg, false)
        }}
        onDisconnect={() => {
          setSyncConfig({ token: '', gistId: '' })
          setSyncStatus('idle')
          setSyncError('')
        }}
        onSyncNow={() => performSync(syncConfig, false)}
        onExportJson={() => {
          const blob = new Blob(
            [JSON.stringify({ completed, favorites, exportedAt: new Date().toISOString() }, null, 2)],
            { type: 'application/json' },
          )
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'oab-lei-seca-progresso.json'
          a.click()
          URL.revokeObjectURL(url)
        }}
        onImportJson={(parsed) => {
          if (parsed?.completed) setCompleted((prev) => ({ ...prev, ...parsed.completed }))
          if (parsed?.favorites) setFavorites((prev) => ({ ...prev, ...parsed.favorites }))
          alert('Progresso importado com sucesso!')
        }}
      />
    </div>
  )
}
